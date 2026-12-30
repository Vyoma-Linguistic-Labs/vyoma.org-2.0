import mongoose from 'mongoose';

export const SECURITY_CONFIG_KEY = 'security';

const securityConfigSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, enum: [SECURITY_CONFIG_KEY], default: SECURITY_CONFIG_KEY, unique: true, immutable: true },
    completeSiteProtection: { type: Boolean, default: true },
    securityHardener: { type: Boolean, default: true },
    spamBlocker: { type: Boolean, default: true },
    hackingBlocker: { type: Boolean, default: true },
    cyberGuard: { type: Boolean, default: true },
    phishingBlocker: { type: Boolean, default: true },
    malwareScanner: { type: Boolean, default: true },
    malwareAutoFix: { type: Boolean, default: true },
    siteMonitor: { type: Boolean, default: true },
    monitorAlertEmail: { type: String, default: '' },
    monitorIntervalSeconds: { type: Number, default: 120, min: 30, max: 3600 },
    cyberGuardMaxPer10s: { type: Number, default: 180, min: 30, max: 5000 },
    lastScanAt: { type: Date, default: null },
    lastScanSummary: { type: mongoose.Schema.Types.Mixed, default: null },
    lastMonitorStatus: { type: String, enum: ['healthy', 'degraded', 'down'], default: 'healthy' },
    lastMonitorCheckAt: { type: Date, default: null },
    lastAlertSentAt: { type: Date, default: null },
    updatedByEmail: { type: String, default: null },
  },
  { timestamps: true }
);

export const SecurityConfigModel = mongoose.model('SecurityConfig', securityConfigSchema);

export const SECURITY_TOGGLE_KEYS = Object.freeze([
  'completeSiteProtection',
  'securityHardener',
  'spamBlocker',
  'hackingBlocker',
  'cyberGuard',
  'phishingBlocker',
  'malwareScanner',
  'malwareAutoFix',
  'siteMonitor',
]);
