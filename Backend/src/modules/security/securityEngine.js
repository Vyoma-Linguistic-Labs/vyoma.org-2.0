import mongoose from 'mongoose';
import { SecurityConfigModel, SECURITY_CONFIG_KEY, SECURITY_TOGGLE_KEYS } from './securityConfig.model.js';

const DEFAULT_CONFIG = Object.freeze({
  completeSiteProtection: true,
  securityHardener: true,
  spamBlocker: true,
  hackingBlocker: true,
  cyberGuard: false,
  phishingBlocker: true,
  malwareScanner: true,
  malwareAutoFix: false,
  siteMonitor: true,
  monitorAlertEmail: '',
  monitorIntervalSeconds: 120,
  cyberGuardMaxPer10s: 180,
  lastScanAt: null,
  lastScanSummary: null,
  lastMonitorStatus: 'healthy',
  lastMonitorCheckAt: null,
  lastAlertSentAt: null,
  updatedByEmail: null,
});

const MAX_RECENT_EVENTS = 120;

let activeConfig = { ...DEFAULT_CONFIG };
const recentEvents = [];
const telemetry = {
  hardenerHeadersApplied: 0,
  spamBlocked: 0,
  hackingBlocked: 0,
  cyberGuardBlocked: 0,
  phishingBlocked: 0,
  malwareBlocked: 0,
  malwareAutoFixed: 0,
  monitorAlertsSent: 0,
};

function sanitizeConfigDoc(doc) {
  if (!doc) return { ...DEFAULT_CONFIG };
  return {
    completeSiteProtection: doc.completeSiteProtection !== false,
    securityHardener: doc.securityHardener !== false,
    spamBlocker: doc.spamBlocker !== false,
    hackingBlocker: doc.hackingBlocker !== false,
    // Opt-in switches: only on when explicitly set true.
    cyberGuard: doc.cyberGuard === true,
    phishingBlocker: doc.phishingBlocker !== false,
    malwareScanner: doc.malwareScanner !== false,
    malwareAutoFix: doc.malwareAutoFix === true,
    siteMonitor: doc.siteMonitor !== false,
    monitorAlertEmail: typeof doc.monitorAlertEmail === 'string' ? doc.monitorAlertEmail : '',
    monitorIntervalSeconds: Number.isFinite(Number(doc.monitorIntervalSeconds)) ? Number(doc.monitorIntervalSeconds) : 120,
    cyberGuardMaxPer10s: Number.isFinite(Number(doc.cyberGuardMaxPer10s)) ? Number(doc.cyberGuardMaxPer10s) : 180,
    lastScanAt: doc.lastScanAt || null,
    lastScanSummary: doc.lastScanSummary || null,
    lastMonitorStatus: doc.lastMonitorStatus || 'healthy',
    lastMonitorCheckAt: doc.lastMonitorCheckAt || null,
    lastAlertSentAt: doc.lastAlertSentAt || null,
    updatedByEmail: doc.updatedByEmail || null,
  };
}

export function getSecurityConfigSnapshot() {
  return {
    ...activeConfig,
    telemetry: { ...telemetry },
    recentEvents: [...recentEvents],
  };
}

export function getPublicSecurityFlags() {
  return {
    completeSiteProtection: activeConfig.completeSiteProtection,
    securityHardener: isFeatureActive('securityHardener'),
    hackingBlocker: isFeatureActive('hackingBlocker'),
    phishingBlocker: isFeatureActive('phishingBlocker'),
  };
}

export function isFeatureActive(key) {
  if (!activeConfig.completeSiteProtection) return false;
  if (key === 'completeSiteProtection') return true;
  return Boolean(activeConfig[key]);
}

export function recordSecurityEvent({ module, severity = 'medium', code, target = '', ip = '', detail = '', action = 'blocked' }) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    module: String(module || 'security'),
    severity,
    code: String(code || 'SECURITY_EVENT'),
    target: String(target || '').slice(0, 220),
    ip: String(ip || '').slice(0, 64),
    detail: String(detail || '').slice(0, 300),
    action,
  };
  recentEvents.unshift(entry);
  if (recentEvents.length > MAX_RECENT_EVENTS) recentEvents.length = MAX_RECENT_EVENTS;

  if (module === 'spamBlocker') telemetry.spamBlocked += 1;
  if (module === 'hackingBlocker') telemetry.hackingBlocked += 1;
  if (module === 'cyberGuard') telemetry.cyberGuardBlocked += 1;
  if (module === 'phishingBlocker') telemetry.phishingBlocked += 1;
  if (module === 'malwareScanner' && action === 'fixed') telemetry.malwareAutoFixed += 1;
  else if (module === 'malwareScanner') telemetry.malwareBlocked += 1;
  if (module === 'siteMonitor' && action === 'email_alert') telemetry.monitorAlertsSent += 1;

  return entry;
}

export function incrementHardenerCount() {
  telemetry.hardenerHeadersApplied += 1;
}

export async function loadSecurityConfigFromDb() {
  if (mongoose.connection.readyState !== 1) return { ...activeConfig };
  const doc = await SecurityConfigModel.findOneAndUpdate(
    { singletonKey: SECURITY_CONFIG_KEY },
    { $setOnInsert: { singletonKey: SECURITY_CONFIG_KEY } },
    { upsert: true, new: true }
  ).lean();
  activeConfig = sanitizeConfigDoc(doc);
  return getSecurityConfigSnapshot();
}

export async function updateSecurityConfigInDb(patch = {}, actorEmail = null) {
  const update = {};
  for (const key of SECURITY_TOGGLE_KEYS) {
    if (typeof patch[key] === 'boolean') update[key] = patch[key];
  }
  if (typeof patch.monitorAlertEmail === 'string') {
    update.monitorAlertEmail = patch.monitorAlertEmail.trim().toLowerCase();
  }
  if (patch.monitorIntervalSeconds !== undefined) {
    const val = Number(patch.monitorIntervalSeconds);
    if (Number.isFinite(val) && val >= 30 && val <= 3600) {
      update.monitorIntervalSeconds = Math.round(val);
    }
  }
  if (patch.cyberGuardMaxPer10s !== undefined) {
    const val = Number(patch.cyberGuardMaxPer10s);
    if (Number.isFinite(val) && val >= 30 && val <= 5000) {
      update.cyberGuardMaxPer10s = Math.round(val);
    }
  }
  if (patch.lastScanAt !== undefined) update.lastScanAt = patch.lastScanAt;
  if (patch.lastScanSummary !== undefined) update.lastScanSummary = patch.lastScanSummary;
  if (patch.lastMonitorStatus !== undefined) update.lastMonitorStatus = patch.lastMonitorStatus;
  if (patch.lastMonitorCheckAt !== undefined) update.lastMonitorCheckAt = patch.lastMonitorCheckAt;
  if (patch.lastAlertSentAt !== undefined) update.lastAlertSentAt = patch.lastAlertSentAt;
  if (actorEmail) update.updatedByEmail = actorEmail;

  activeConfig = { ...activeConfig, ...update };

  if (mongoose.connection.readyState === 1) {
    const doc = await SecurityConfigModel.findOneAndUpdate(
      { singletonKey: SECURITY_CONFIG_KEY },
      { $set: update, $setOnInsert: { singletonKey: SECURITY_CONFIG_KEY } },
      { upsert: true, new: true }
    ).lean();
    activeConfig = sanitizeConfigDoc(doc);
  }

  return getSecurityConfigSnapshot();
}

export function resetSecurityEngineForTests() {
  activeConfig = { ...DEFAULT_CONFIG };
  recentEvents.length = 0;
  for (const key of Object.keys(telemetry)) {
    telemetry[key] = 0;
  }
}
