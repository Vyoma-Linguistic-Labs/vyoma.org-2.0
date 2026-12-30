import { Router } from 'express';
import { sendSuccess, ApiError } from '../../utils/apiResponse.js';
import { requirePermission } from '../../middleware/requireRole.js';
import { denyDepartmentRoles } from '../../middleware/denyDepartmentRoles.js';
import { recordAudit } from '../audit/audit.service.js';
import { getFirewallStats } from '../../middleware/securityFirewall.js';
import { getSpamStats } from '../../middleware/spamShield.js';
import {
  getPublicSecurityFlags,
  isFeatureActive,
  getSecurityConfigSnapshot,
  updateSecurityConfigInDb,
  resetSecurityEngineForTests,
} from './securityEngine.js';
import { runFullSiteSecurityScan } from './malwareScanner.js';
import { getMonitorHistory, runSiteHealthCheck } from './siteMonitor.js';
import { SECURITY_TOGGLE_KEYS } from './securityConfig.model.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public minimal read endpoint consumed by Frontend Edge proxy (no secrets,
// no PII, no telemetry counts).
export const securityPublicRouter = Router();
securityPublicRouter.get('/security-status', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return sendSuccess(res, getPublicSecurityFlags());
});

// Admin Security Control Center router (/api/v1/admin/security)
// Strictly limited to Core Admins holding settings:read / settings:write.
export const securityAdminRouter = Router();

securityAdminRouter.get('/status', denyDepartmentRoles, requirePermission('settings:read'), (_req, res) => {
  return sendSuccess(res, {
    config: getSecurityConfigSnapshot(),
    firewall: getFirewallStats(),
    spam: getSpamStats(),
    monitorHistory: getMonitorHistory(),
  });
});

securityAdminRouter.put('/config', denyDepartmentRoles, requirePermission('settings:write'), async (req, res, next) => {
  try {
    const body = req.body || {};
    const patch = {};

    for (const key of SECURITY_TOGGLE_KEYS) {
      if (key in body) {
        if (typeof body[key] !== 'boolean') {
          throw new ApiError(422, 'VALIDATION_ERROR', `${key} must be a boolean.`, { [key]: 'Must be true or false.' });
        }
        patch[key] = body[key];
      }
    }

    if ('monitorAlertEmail' in body) {
      if (typeof body.monitorAlertEmail !== 'string') {
        throw new ApiError(422, 'VALIDATION_ERROR', 'monitorAlertEmail must be text.');
      }
      const trimmed = body.monitorAlertEmail.trim();
      if (trimmed && !EMAIL_RE.test(trimmed)) {
        throw new ApiError(422, 'VALIDATION_ERROR', 'Enter a valid admin alert email address.', { monitorAlertEmail: 'Invalid email address.' });
      }
      patch.monitorAlertEmail = trimmed.toLowerCase();
    }

    if ('monitorIntervalSeconds' in body) {
      const n = Number(body.monitorIntervalSeconds);
      if (!Number.isFinite(n) || n < 30 || n > 3600) {
        throw new ApiError(422, 'VALIDATION_ERROR', 'Monitor interval must be between 30 and 3600 seconds.');
      }
      patch.monitorIntervalSeconds = Math.round(n);
    }

    if ('cyberGuardMaxPer10s' in body) {
      const n = Number(body.cyberGuardMaxPer10s);
      if (!Number.isFinite(n) || n < 30 || n > 5000) {
        throw new ApiError(422, 'VALIDATION_ERROR', 'Cyber Guard rate threshold must be between 30 and 5000 requests per 10 seconds.');
      }
      patch.cyberGuardMaxPer10s = Math.round(n);
    }

    const updated = await updateSecurityConfigInDb(patch, req.user.email);

    await recordAudit({
      actor: { _id: req.user.id, email: req.user.email },
      action: 'security.config_updated',
      targetType: 'SecurityConfig',
      targetId: 'global',
      details: patch,
      req,
    });

    return sendSuccess(res, {
      config: updated,
      firewall: getFirewallStats(),
      spam: getSpamStats(),
      monitorHistory: getMonitorHistory(),
    });
  } catch (err) {
    next(err);
  }
});

securityAdminRouter.post('/scan', denyDepartmentRoles, requirePermission('settings:write'), async (req, res, next) => {
  try {
    // Auto-fix needs both the request and the Security Center switch. Even
    // then it only saves cleaned drafts for an administrator to publish.
    const autoFix = Boolean(req.body?.autoFix) && isFeatureActive('malwareAutoFix');
    const result = await runFullSiteSecurityScan({
      applyAutoFix: autoFix,
      actorEmail: req.user.email,
    });
    await recordAudit({
      actor: { _id: req.user.id, email: req.user.email },
      action: autoFix ? 'security.scan_auto_fix' : 'security.scan',
      targetType: 'SecurityConfig',
      targetId: 'global',
      details: { totalFindings: result.totalFindings, fixedCount: result.fixedCount },
      req,
    });
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
});

securityAdminRouter.post('/monitor/check', denyDepartmentRoles, requirePermission('settings:write'), async (req, res, next) => {
  try {
    const testEmail = Boolean(req.body?.testEmail);
    const snapshot = await runSiteHealthCheck({
      notify: true,
      forceEmail: testEmail,
      reason: testEmail ? 'manual_test_alert' : 'manual_check',
    });
    await recordAudit({
      actor: { _id: req.user.id, email: req.user.email },
      action: testEmail ? 'security.monitor_test_email' : 'security.monitor_check',
      targetType: 'SecurityConfig',
      targetId: 'global',
      details: { status: snapshot.status, alertSent: snapshot.alertSent, alertOutcome: snapshot.alertOutcome },
      req,
    });
    return sendSuccess(res, {
      snapshot,
      monitorHistory: getMonitorHistory(),
      config: getSecurityConfigSnapshot(),
    });
  } catch (err) {
    next(err);
  }
});

securityAdminRouter.post('/events/clear', denyDepartmentRoles, requirePermission('settings:write'), async (req, res, next) => {
  try {
    const current = getSecurityConfigSnapshot();
    resetSecurityEngineForTests();
    // Preserve persisted config toggles/email across event log clear
    const restored = await updateSecurityConfigInDb(
      {
        completeSiteProtection: current.completeSiteProtection,
        securityHardener: current.securityHardener,
        spamBlocker: current.spamBlocker,
        hackingBlocker: current.hackingBlocker,
        cyberGuard: current.cyberGuard,
        phishingBlocker: current.phishingBlocker,
        malwareScanner: current.malwareScanner,
        malwareAutoFix: current.malwareAutoFix,
        siteMonitor: current.siteMonitor,
        monitorAlertEmail: current.monitorAlertEmail,
        monitorIntervalSeconds: current.monitorIntervalSeconds,
        cyberGuardMaxPer10s: current.cyberGuardMaxPer10s,
      },
      req.user.email
    );
    return sendSuccess(res, {
      config: restored,
      firewall: getFirewallStats(),
      spam: getSpamStats(),
    });
  } catch (err) {
    next(err);
  }
});
