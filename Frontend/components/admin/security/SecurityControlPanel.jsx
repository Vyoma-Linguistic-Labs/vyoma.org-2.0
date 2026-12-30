'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { Button } from '@/components/common/Button';
import { useToast } from '@/components/admin/ui/Toast';

const MODULES = [
  {
    key: 'securityHardener',
    label: 'Security Hardener',
    description: 'Enforces strict anti-clickjacking, MIME-sniff, referrer, permissions, and cross-domain HTTP security headers.',
  },
  {
    key: 'spamBlocker',
    label: 'Spam Blocker',
    description: 'Blocks honeypot bots, instant form submits, disposable email domains, link stuffing, duplicate replays, and floods.',
  },
  {
    key: 'hackingBlocker',
    label: 'Hacking Blocker',
    description: 'Blocks scanner probes (/.env, /wp-login.php, .. traversal), prototype pollution keys, and header exploit vectors.',
  },
  {
    key: 'cyberGuard',
    label: 'Cyber Security Guard',
    description: 'Burst & flood shield throttling aggressive external traffic per verified client IP. Off by default: test on TEST before enabling in production. The site\'s own servers are never throttled.',
  },
  {
    key: 'phishingBlocker',
    label: 'Phishing Attack Blocker',
    description: 'Blocks open redirects, @ userinfo credential spoofs, punycode lookalikes, shorteners, and unsafe URLs across all pages.',
  },
  {
    key: 'malwareScanner',
    label: 'Malware / Antivirus Scanner',
    description: 'Inspects file uploads for executables, PHP shells, <script> injections, weaponized PDFs, and double extensions.',
  },
  {
    key: 'malwareAutoFix',
    label: 'Malware Auto-Fixer',
    description: 'When you run Scan & Auto-Fix, saves a cleaned version of each infected page or blog post as a DRAFT for review (the live site is unchanged until an admin publishes it) and quarantines malicious local files. Unsafe redirects are reported for manual removal. Off by default.',
  },
  {
    key: 'siteMonitor',
    label: 'Site Health Monitor',
    description: 'Continuously checks database, memory, and 5xx error spikes, emailing the Admin Alert Inbox if the site degrades or fails.',
  },
];

function StatusPill({ active }) {
  return (
    <span
      className={`rounded-pill px-2.5 py-0.5 font-sans text-xs font-bold ${
        active ? 'bg-green-100 text-green-700' : 'bg-amber-gold/25 text-charcoal'
      }`}
    >
      {active ? 'ON' : 'OFF'}
    </span>
  );
}

export function SecurityControlPanel() {
  const { apiFetch } = useAdminAuth();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyKey, setBusyKey] = useState(null);
  const [activeTab, setActiveTab] = useState('scan'); // 'scan' | 'events' | 'monitor'

  const [alertEmail, setAlertEmail] = useState('');
  const [intervalSec, setIntervalSec] = useState('120');
  const [burstMax, setBurstMax] = useState('180');
  const [scanResult, setScanResult] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await apiFetch('/admin/security/status');
      setData(res);
      setAlertEmail(res.config?.monitorAlertEmail || '');
      setIntervalSec(String(res.config?.monitorIntervalSeconds || 120));
      setBurstMax(String(res.config?.cyberGuardMaxPer10s || 180));
      if (res.config?.lastScanSummary && !scanResult) {
        setScanResult(res.config.lastScanSummary);
      }
    } catch (err) {
      setError(err.message || 'Unable to load Site Security status.');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, scanResult]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleFlag = async (key) => {
    if (!data?.config || busyKey) return;
    const nextValue = !data.config[key];
    setBusyKey(key);
    try {
      const updated = await apiFetch('/admin/security/config', {
        method: 'PUT',
        body: { [key]: nextValue },
      });
      setData(updated);
      toast.success(`${key === 'completeSiteProtection' ? 'Complete Site Protection' : MODULES.find((m) => m.key === key)?.label || key} turned ${nextValue ? 'ON' : 'OFF'}.`);
    } catch (err) {
      toast.error(err.message || 'Failed to update security setting.');
    } finally {
      setBusyKey(null);
    }
  };

  const saveMonitorAndGuardSettings = async (e) => {
    e.preventDefault();
    if (busyKey) return;
    setBusyKey('monitor-save');
    try {
      const updated = await apiFetch('/admin/security/config', {
        method: 'PUT',
        body: {
          monitorAlertEmail: alertEmail,
          monitorIntervalSeconds: Number(intervalSec) || 120,
          cyberGuardMaxPer10s: Number(burstMax) || 180,
        },
      });
      setData(updated);
      toast.success('Monitor & Cyber Guard thresholds saved.');
    } catch (err) {
      toast.error(err.message || 'Failed to save monitor configuration.');
    } finally {
      setBusyKey(null);
    }
  };

  const runScan = async (autoFix) => {
    if (busyKey) return;
    setBusyKey(autoFix ? 'scan-fix' : 'scan');
    try {
      const res = await apiFetch('/admin/security/scan', {
        method: 'POST',
        body: { autoFix },
      });
      setScanResult(res);
      setActiveTab('scan');
      await load();
      toast.success(
        res.totalFindings === 0
          ? 'Full site scan complete: zero malware or phishing issues found.'
          : autoFix
            ? `Scan & Auto-Fix complete: ${res.draftsPrepared ?? 0} cleaned draft(s) saved for review (publish them in the editor to apply), ${res.fixedCount ?? 0} file(s) quarantined, ${res.totalFindings} finding(s) in total.`
            : `Scan complete: found ${res.totalFindings} potential issue(s).`
      );
    } catch (err) {
      toast.error(err.message || 'Security scan failed.');
    } finally {
      setBusyKey(null);
    }
  };

  const runMonitorCheck = async (testEmail = false) => {
    if (busyKey) return;
    setBusyKey(testEmail ? 'test-email' : 'health-check');
    try {
      const res = await apiFetch('/admin/security/monitor/check', {
        method: 'POST',
        body: { testEmail },
      });
      await load();
      setActiveTab('monitor');
      if (testEmail) {
        toast.success(
          res.snapshot?.alertSent
            ? 'Test alert email sent successfully to admin email!'
            : `Health check logged (${res.snapshot?.alertOutcome || 'configure SMTP/alert email to deliver mail'}).`
        );
      } else {
        toast.success(`Site health check: ${res.snapshot?.status?.toUpperCase() || 'OK'}.`);
      }
    } catch (err) {
      toast.error(err.message || 'Health check failed.');
    } finally {
      setBusyKey(null);
    }
  };

  const clearEventLog = async () => {
    if (busyKey) return;
    setBusyKey('clear-events');
    try {
      await apiFetch('/admin/security/events/clear', { method: 'POST' });
      await load();
      toast.success('Security event counters and recent log cleared.');
    } catch (err) {
      toast.error(err.message || 'Could not clear security events.');
    } finally {
      setBusyKey(null);
    }
  };

  const cfg = data?.config;
  const masterOn = Boolean(cfg?.completeSiteProtection);
  const activeCount = cfg ? MODULES.filter((m) => masterOn && cfg[m.key]).length : 0;

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-6 pb-16 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="rounded-pill bg-sky-mist px-2.5 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wider text-vyoma-blue">
            Protection &amp; Monitoring Control Center
          </span>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-vyoma-blue-deep sm:text-3xl">
            Site Security &amp; Anti-Spam Shield
          </h1>
          <p className="mt-1 font-sans text-sm text-charcoal/75">
            Switch any protection layer ON or OFF live, run site-wide malware &amp; phishing URL scans with Auto-Fix, and configure downtime email alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded-lg border border-[var(--border-subtle)] bg-white px-3.5 py-2 font-sans text-xs font-semibold text-charcoal hover:border-vyoma-blue"
        >
          Refresh Status
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 font-sans text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-8 text-center font-sans text-sm text-charcoal/65">
          Loading Site Security telemetry…
        </div>
      ) : cfg ? (
        <div className="space-y-6">
          {/* Master Protection Switch & Quick Actions */}
          <div className={`rounded-2xl border p-5 shadow-card ${masterOn ? 'border-vyoma-blue/25 bg-white' : 'border-amber-gold bg-amber-gold/10'}`}>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-bold text-vyoma-blue-deep">Complete Site Protection</h2>
                  <StatusPill active={masterOn} />
                  <span className="rounded-pill bg-sky-mist px-2.5 py-0.5 font-sans text-xs font-bold text-vyoma-blue">
                    {activeCount} / {MODULES.length} Layers Active
                  </span>
                </div>
                <p className="mt-1 font-sans text-sm text-charcoal/75">
                  Master kill-switch controlling edge WAF, backend firewall, anti-spam shield, cyber burst guard, phishing URL blocker, and upload malware scanning.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  variant={masterOn ? 'admin-destructive' : 'admin-success'}
                  loading={busyKey === 'completeSiteProtection'}
                  disabled={Boolean(busyKey)}
                  onClick={() => toggleFlag('completeSiteProtection')}
                >
                  {masterOn ? 'Turn Complete Protection OFF' : 'Turn Complete Protection ON'}
                </Button>
                <Button
                  type="button"
                  variant="solid"
                  loading={busyKey === 'scan'}
                  disabled={Boolean(busyKey)}
                  onClick={() => runScan(false)}
                >
                  Run Full Site Scan
                </Button>
                <Button
                  type="button"
                  variant="admin-success"
                  loading={busyKey === 'scan-fix'}
                  disabled={Boolean(busyKey)}
                  onClick={() => runScan(true)}
                >
                  Scan &amp; Auto-Fix
                </Button>
              </div>
            </div>

            {/* Live Counters Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Hardened Responses', value: cfg.telemetry?.hardenerHeadersApplied ?? 0 },
                { label: 'Spam Blocked', value: cfg.telemetry?.spamBlocked ?? 0 },
                { label: 'Hacks Blocked', value: cfg.telemetry?.hackingBlocked ?? 0 },
                { label: 'Phishing Blocked', value: cfg.telemetry?.phishingBlocked ?? 0 },
                { label: 'Malware Blocked / Fixed', value: (cfg.telemetry?.malwareBlocked ?? 0) + (cfg.telemetry?.malwareAutoFixed ?? 0) },
                { label: 'Cyber Guard Blocks', value: cfg.telemetry?.cyberGuardBlocked ?? 0 },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border border-[var(--border-subtle)] bg-sky-tint/45 px-3 py-2.5">
                  <p className="font-sans text-[11px] font-bold uppercase text-charcoal/60">{stat.label}</p>
                  <p className="mt-0.5 font-display text-xl font-bold text-vyoma-blue-deep">{stat.value.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Individual Toggle Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {MODULES.map((mod) => {
              const effectiveOn = masterOn && Boolean(cfg[mod.key]);
              return (
                <div key={mod.key} className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-sans text-base font-bold text-vyoma-blue-deep">{mod.label}</h3>
                        <StatusPill active={effectiveOn} />
                      </div>
                      <p className="mt-1 font-sans text-xs leading-relaxed text-charcoal/75">{mod.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFlag(mod.key)}
                      disabled={Boolean(busyKey)}
                      className={`shrink-0 rounded-lg border px-3 py-1.5 font-sans text-xs font-bold transition-colors ${
                        cfg[mod.key]
                          ? 'border-vyoma-blue/30 bg-sky-mist/60 text-vyoma-blue hover:bg-red-50 hover:text-red-700'
                          : 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100'
                      }`}
                    >
                      {busyKey === mod.key ? 'Updating…' : cfg[mod.key] ? 'Switch OFF' : 'Switch ON'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Site Monitor & Cyber Guard Config Form */}
          <form onSubmit={saveMonitorAndGuardSettings} className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-vyoma-blue-deep">
                  Site Monitor Alerting &amp; Cyber Guard Thresholds
                </h2>
                <p className="font-sans text-xs text-charcoal/70">
                  When database/site health degrades or fails, an instant action alert email is sent to this admin inbox.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => runMonitorCheck(false)}
                  disabled={Boolean(busyKey)}
                  className="rounded-lg border border-vyoma-blue/40 bg-white px-3 py-1.5 font-sans text-xs font-semibold text-vyoma-blue hover:bg-sky-mist/40"
                >
                  {busyKey === 'health-check' ? 'Checking…' : 'Check Health Now'}
                </button>
                <button
                  type="button"
                  onClick={() => runMonitorCheck(true)}
                  disabled={Boolean(busyKey) || !alertEmail.trim()}
                  className="rounded-lg border border-amber-gold bg-amber-gold/15 px-3 py-1.5 font-sans text-xs font-semibold text-charcoal hover:bg-amber-gold/25 disabled:opacity-50"
                >
                  {busyKey === 'test-email' ? 'Sending…' : 'Send Test Alert Email'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-sans text-xs font-bold uppercase text-charcoal/65">
                  Admin Alert Email ID
                </label>
                <input
                  type="email"
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder="admin@vyoma.org"
                  className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-sans text-xs font-bold uppercase text-charcoal/65">
                  Monitor Interval (seconds)
                </label>
                <input
                  type="number"
                  min={30}
                  max={3600}
                  value={intervalSec}
                  onChange={(e) => setIntervalSec(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-sans text-xs font-bold uppercase text-charcoal/65">
                  Cyber Guard Max Reqs / 10s
                </label>
                <input
                  type="number"
                  min={30}
                  max={5000}
                  value={burstMax}
                  onChange={(e) => setBurstMax(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm"
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <Button type="submit" variant="solid" loading={busyKey === 'monitor-save'} disabled={Boolean(busyKey)}>
                Save Monitor Settings
              </Button>
            </div>
          </form>

          {/* Diagnostic Tabs */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'scan', label: 'Malware & Phishing Scan Report' },
                  { key: 'events', label: `Blocked Events (${(cfg.recentEvents || []).length})` },
                  { key: 'monitor', label: `Site Monitor History (${(data.monitorHistory || []).length})` },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActiveTab(t.key)}
                    className={`rounded-lg px-3.5 py-1.5 font-sans text-xs font-bold ${
                      activeTab === t.key ? 'bg-vyoma-blue text-white' : 'bg-sky-tint text-charcoal hover:bg-sky-mist'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {activeTab === 'events' && (
                <button
                  type="button"
                  onClick={clearEventLog}
                  disabled={Boolean(busyKey)}
                  className="rounded-md border border-[var(--border-subtle)] px-3 py-1 font-sans text-xs font-semibold text-charcoal/80 hover:border-red-300 hover:text-red-700"
                >
                  Clear Event Log
                </button>
              )}
            </div>

            {activeTab === 'scan' && (
              <div>
                {!scanResult ? (
                  <p className="font-sans text-sm text-charcoal/70">
                    Click <strong>Run Full Site Scan</strong> or <strong>Scan &amp; Auto-Fix</strong> above to inspect all CMS pages, blog posts, redirect links, and local uploaded media files.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3 rounded-lg bg-sky-tint/50 p-3 font-sans text-xs text-charcoal">
                      <span>
                        Last scan: <strong>{new Date(scanResult.scannedAt).toLocaleString()}</strong>
                      </span>
                      <span>Pages: <strong>{scanResult.checked?.contentDocuments ?? 0}</strong></span>
                      <span>Blog posts: <strong>{scanResult.checked?.blogPosts ?? 0}</strong></span>
                      <span>Redirects: <strong>{scanResult.checked?.redirects ?? 0}</strong></span>
                      <span>Files: <strong>{scanResult.checked?.localFiles ?? 0}</strong></span>
                      <span>Findings: <strong>{scanResult.totalFindings ?? 0}</strong></span>
                      <span>Drafts for review: <strong>{scanResult.draftsPrepared ?? 0}</strong></span>
                      <span>Files quarantined: <strong>{scanResult.fixedCount ?? 0}</strong></span>
                    </div>
                    {(scanResult.findings || []).length === 0 ? (
                      <p className="rounded-lg border border-green-200 bg-green-50 p-4 font-sans text-sm font-semibold text-green-700">
                        ✓ All scanned pages, URLs, posts, redirects, and uploaded files are clean.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {scanResult.findings.map((f, idx) => (
                          <li key={idx} className="rounded-lg border border-red-200 bg-red-50/50 p-3 font-sans text-xs text-charcoal">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-bold uppercase text-red-700">
                                {f.category} · {f.location}
                              </span>
                              <span className={`rounded-pill px-2 py-0.5 font-bold ${f.fixed ? 'bg-green-100 text-green-700' : 'bg-amber-gold/25 text-charcoal'}`}>
                                {f.fixed ? 'AUTO-FIXED' : f.fixable ? 'FIXABLE' : 'MANUAL REVIEW'}
                              </span>
                            </div>
                            <p className="mt-1 text-charcoal/80">{f.detail}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'events' && (
              <div>
                {(cfg.recentEvents || []).length === 0 ? (
                  <p className="font-sans text-sm text-charcoal/70">No blocked threats or alerts recorded since startup.</p>
                ) : (
                  <ul className="max-h-[380px] space-y-2 overflow-y-auto">
                    {cfg.recentEvents.map((ev) => (
                      <li key={ev.id} className="rounded-lg border border-[var(--border-subtle)] bg-sky-tint/25 p-3 font-sans text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-vyoma-blue-deep">
                            [{ev.module}] {ev.code}
                          </span>
                          <span className="text-charcoal/60">{new Date(ev.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="mt-1 text-charcoal/80">{ev.detail}</p>
                        {ev.target && <p className="mt-0.5 truncate font-mono text-[11px] text-charcoal/60">Target: {ev.target}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === 'monitor' && (
              <div>
                {(data.monitorHistory || []).length === 0 ? (
                  <p className="font-sans text-sm text-charcoal/70">
                    No manual or scheduled checks logged yet. Click <strong>Check Health Now</strong> above.
                  </p>
                ) : (
                  <ul className="max-h-[380px] space-y-2 overflow-y-auto">
                    {data.monitorHistory.map((h, idx) => (
                      <li key={idx} className="rounded-lg border border-[var(--border-subtle)] bg-sky-tint/25 p-3 font-sans text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold uppercase text-vyoma-blue-deep">
                            Status: {h.status} ({h.reason})
                          </span>
                          <span className="text-charcoal/60">{new Date(h.checkedAt).toLocaleString()}</span>
                        </div>
                        <p className="mt-1 text-charcoal/80">
                          DB: {h.checks?.database?.detail} · Memory: {h.checks?.memory?.detail} · Errors: {h.checks?.runtimeErrors?.detail}
                          {h.alertOutcome ? ` · Email Alert: ${h.alertOutcome}` : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
