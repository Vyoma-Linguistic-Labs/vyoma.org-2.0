import mongoose from 'mongoose';
import { sendMail } from '../../services/mailer.js';
import { env } from '../../config/env.js';
import { escapeHtml } from '../../utils/htmlEscape.js';
import {
  getSecurityConfigSnapshot,
  isFeatureActive,
  recordSecurityEvent,
  updateSecurityConfigInDb,
} from './securityEngine.js';

const ALERT_COOLDOWN_MS = 15 * 60 * 1000;
const serverFailures = [];
const monitorHistory = [];
const MAX_HISTORY = 40;

export function recordMonitorRuntimeFailure(detail) {
  serverFailures.push({ ts: Date.now(), detail: String(detail || 'Internal error').slice(0, 200) });
  if (serverFailures.length > 50) serverFailures.shift();
}

export function getMonitorHistory() {
  return [...monitorHistory];
}

export async function runSiteHealthCheck({ notify = true, forceEmail = false, reason = 'scheduled' } = {}) {
  const cfg = getSecurityConfigSnapshot();
  const checks = {
    database: { ok: mongoose.connection.readyState === 1, detail: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected' },
    memory: { ok: true, detail: '' },
    runtimeErrors: { ok: true, detail: '0 recent 5xx failures' },
  };

  const mem = process.memoryUsage();
  const heapMb = Math.round(mem.heapUsed / (1024 * 1024));
  const rssMb = Math.round(mem.rss / (1024 * 1024));
  checks.memory.detail = `${heapMb} MB heap / ${rssMb} MB RSS`;
  if (rssMb > 1800) {
    checks.memory.ok = false;
    checks.memory.detail = `High memory pressure: ${rssMb} MB RSS`;
  }

  const recentCut = Date.now() - 5 * 60 * 1000;
  const recentErrs = serverFailures.filter((f) => f.ts >= recentCut);
  if (recentErrs.length >= 10) {
    checks.runtimeErrors.ok = false;
    checks.runtimeErrors.detail = `${recentErrs.length} internal 5xx errors in the last 5 minutes`;
  }

  let status = 'healthy';
  if (!checks.database.ok) status = 'down';
  else if (!checks.memory.ok || !checks.runtimeErrors.ok) status = 'degraded';

  const snapshot = {
    checkedAt: new Date().toISOString(),
    status,
    uptimeSeconds: Math.round(process.uptime()),
    checks,
    reason,
    alertSent: false,
    alertOutcome: null,
  };

  monitorHistory.unshift(snapshot);
  if (monitorHistory.length > MAX_HISTORY) monitorHistory.length = MAX_HISTORY;

  await updateSecurityConfigInDb({
    lastMonitorStatus: status,
    lastMonitorCheckAt: new Date(),
  });

  const shouldNotify =
    notify &&
    isFeatureActive('siteMonitor') &&
    Boolean(cfg.monitorAlertEmail) &&
    (forceEmail || status !== 'healthy');

  if (shouldNotify) {
    const lastAlertMs = cfg.lastAlertSentAt ? new Date(cfg.lastAlertSentAt).getTime() : 0;
    if (forceEmail || Date.now() - lastAlertMs >= ALERT_COOLDOWN_MS) {
      const subject = forceEmail
        ? '[Vyoma.org Monitor] Test Security & Health Alert'
        : `[Vyoma.org Monitor] URGENT: Site status is ${status.toUpperCase()}`;

      const failedList = Object.entries(checks)
        .map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${v.ok ? 'OK' : 'FAILED'} — ${escapeHtml(v.detail)}</li>`)
        .join('');

      const html = `
        <div style="font-family:sans-serif;max-width:600px;line-height:1.5;color:#1f2937">
          <h2 style="color:#003388">${forceEmail ? 'Site Monitor Test Notification' : 'Site Health Alert — Action Required'}</h2>
          <p><strong>Status:</strong> ${escapeHtml(status.toUpperCase())}</p>
          <p><strong>Environment:</strong> ${escapeHtml(env.nodeEnv)} | <strong>Checked at:</strong> ${escapeHtml(snapshot.checkedAt)}</p>
          <ul>${failedList}</ul>
          <p>Please sign in to <strong>Vyoma Admin → Site Security</strong> to review diagnostics and take action.</p>
        </div>
      `;

      const mailRes = await sendMail({
        to: cfg.monitorAlertEmail,
        subject,
        html,
      });

      snapshot.alertSent = Boolean(mailRes?.sent);
      snapshot.alertOutcome = mailRes?.sent ? 'sent' : (mailRes?.reason || 'not_configured');

      await updateSecurityConfigInDb({ lastAlertSentAt: new Date() });
      recordSecurityEvent({
        module: 'siteMonitor',
        severity: status === 'down' ? 'critical' : 'medium',
        code: forceEmail ? 'MONITOR_TEST_EMAIL' : 'MONITOR_HEALTH_ALERT',
        target: cfg.monitorAlertEmail,
        detail: `Status=${status}, email=${snapshot.alertOutcome}`,
        action: 'email_alert',
      });
    } else {
      snapshot.alertOutcome = 'cooldown_active';
    }
  }

  return snapshot;
}

export function startSiteMonitorScheduler() {
  if (process.env.NODE_TEST_CONTEXT) return { stop: () => {} };

  let lastRun = 0;
  const timer = setInterval(async () => {
    try {
      if (!isFeatureActive('siteMonitor')) return;
      const cfg = getSecurityConfigSnapshot();
      const intervalMs = Math.max(30, Number(cfg.monitorIntervalSeconds || 120)) * 1000;
      if (Date.now() - lastRun < intervalMs) return;
      lastRun = Date.now();
      await runSiteHealthCheck({ notify: true, forceEmail: false, reason: 'scheduled' });
    } catch (err) {
      console.error('[siteMonitor] periodic check error:', err.message);
    }
  }, 30_000);

  if (typeof timer.unref === 'function') timer.unref();
  return { stop: () => clearInterval(timer) };
}
