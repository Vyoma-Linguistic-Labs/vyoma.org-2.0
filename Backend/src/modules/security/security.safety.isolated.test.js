// Database-free checks for the Security Center safety fixes:
// opt-in defaults, verified client IP for the burst limit, exemption of the
// site's own servers, and the exact-file quarantine filter.
import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { env } from '../../config/env.js';
import { SecurityConfigModel } from './securityConfig.model.js';
import { getSecurityConfigSnapshot, isFeatureActive, updateSecurityConfigInDb } from './securityEngine.js';
import {
  securityFirewallMiddleware,
  securityClientIp,
  isBurstExemptIp,
  resetFirewallState,
} from '../../middleware/securityFirewall.js';
import { quarantineStorageKeyFilter } from './malwareScanner.js';

const SECRET = 'a'.repeat(64);
const ORIGINAL_SECRET = env.authProxySharedSecret;

beforeEach(() => {
  resetFirewallState();
  env.authProxySharedSecret = SECRET;
});

after(() => {
  env.authProxySharedSecret = ORIGINAL_SECRET;
  resetFirewallState();
});

function fakeReq({ ip = '198.51.100.20', headers = {} } = {}) {
  return { ip, method: 'GET', url: '/api/v1/public/pages/home', originalUrl: '/api/v1/public/pages/home', headers, query: {}, body: undefined };
}

function run(req) {
  let status = null;
  let nextCalled = false;
  const res = {
    setHeader() {},
    status(code) { status = code; return this; },
    json() { return this; },
  };
  securityFirewallMiddleware(req, res, () => { nextCalled = true; });
  return nextCalled ? 'next' : status;
}

test('defaults: burst limit (cyber guard) and auto-fix are opt-in; scanning and blocking stay on', () => {
  const cfg = getSecurityConfigSnapshot();
  assert.equal(cfg.cyberGuard, false);
  assert.equal(cfg.malwareAutoFix, false);
  for (const key of ['securityHardener', 'spamBlocker', 'hackingBlocker', 'phishingBlocker', 'malwareScanner']) {
    assert.equal(cfg[key], true, key);
  }
  const fresh = new SecurityConfigModel({});
  assert.equal(fresh.cyberGuard, false);
  assert.equal(fresh.malwareAutoFix, false);
  assert.equal(fresh.malwareScanner, true);
});

test('with the burst limit off (default), heavy traffic from one address is never throttled', () => {
  const results = Array.from({ length: 400 }, () => run(fakeReq()));
  assert.ok(results.every((r) => r === 'next'));
});

test('client IP: x-trusted-client-ip is used only with the matching shared secret', () => {
  assert.equal(securityClientIp(fakeReq({ headers: { 'x-trusted-client-ip': '203.0.113.9' } })), '198.51.100.20');
  assert.equal(
    securityClientIp(fakeReq({ headers: { 'x-trusted-client-ip': '203.0.113.9', 'x-internal-auth-secret': 'b'.repeat(64) } })),
    '198.51.100.20'
  );
  assert.equal(
    securityClientIp(fakeReq({ headers: { 'x-trusted-client-ip': '203.0.113.9', 'x-internal-auth-secret': SECRET } })),
    '203.0.113.9'
  );
});

test('burst limit cannot be bypassed by faking x-trusted-client-ip', async () => {
  await updateSecurityConfigInDb({ cyberGuard: true, cyberGuardMaxPer10s: 30 });
  assert.equal(isFeatureActive('cyberGuard'), true);
  const results = Array.from({ length: 31 }, (_, i) =>
    run(fakeReq({ headers: { 'x-trusted-client-ip': `203.0.113.${i + 1}` } }))
  );
  assert.deepEqual(results.slice(0, 30), Array(30).fill('next'));
  assert.equal(results[30], 429);
});

test("burst limit never throttles the site's own servers (loopback and private addresses)", async () => {
  await updateSecurityConfigInDb({ cyberGuard: true, cyberGuardMaxPer10s: 30 });
  for (const ip of ['127.0.0.1', '::ffff:127.0.0.1', '172.26.1.240', '10.0.0.5', '192.168.1.10', '::ffff:172.26.1.240']) {
    assert.equal(isBurstExemptIp(ip), true, ip);
    const results = Array.from({ length: 60 }, () => run(fakeReq({ ip })));
    assert.ok(results.every((r) => r === 'next'), ip);
  }
  for (const ip of ['172.15.0.1', '172.32.0.1', '198.51.100.20', '8.8.8.8']) assert.equal(isBurstExemptIp(ip), false, ip);
});

test('quarantine matches only the exact file, never a substring or a regex look-alike', () => {
  const re = new RegExp(quarantineStorageKeyFilter('a.b(1).png').storageKey.$regex);
  assert.ok(re.test('a.b(1).png'));
  assert.ok(re.test('media/a.b(1).png'));
  assert.ok(!re.test('media/axb(1).png'), '"." must not match any character');
  assert.ok(!re.test('media/xa.b(1).png'), 'must not match a longer file name');
  assert.ok(!re.test('media/a.b(1).png.bak'));
});
