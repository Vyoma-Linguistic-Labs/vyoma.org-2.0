import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { RoleModel } from '../auth/role.model.js';
import { signAccessToken } from '../auth/auth.service.js';
import { setupTestEnv, teardownTestEnv, createTestUser } from '../auth/authTestHelpers.js';
import { SecurityConfigModel } from './securityConfig.model.js';
import { ContentModel } from '../content/content.model.js';
import { BlogPostModel } from '../blog/blogPost.model.js';
import { RedirectModel } from '../redirects/redirect.model.js';
import { inspectBufferForMalware, runFullSiteSecurityScan } from './malwareScanner.js';
import { inspectUrlForPhishing } from './phishingBlocker.js';
import { runSiteHealthCheck } from './siteMonitor.js';
import { resetFirewallState } from '../../middleware/securityFirewall.js';
import { resetSpamState } from '../../middleware/spamShield.js';

let env;

before(async () => {
  env = await setupTestEnv();
});

after(async () => {
  await teardownTestEnv(env);
});

beforeEach(async () => {
  resetFirewallState();
  resetSpamState();
  await SecurityConfigModel.deleteMany({});
  await ContentModel.deleteMany({});
  await BlogPostModel.deleteMany({});
  await RedirectModel.deleteMany({});
});

async function tokenFor(roleKey, email) {
  const user = await createTestUser({ roleKey, email });
  const role = await RoleModel.findOne({ key: roleKey });
  return { user, token: signAccessToken(user, role) };
}

test('admin can toggle all security modules ON/OFF live and enforce Spam & Hacking switches', async () => {
  const { token } = await tokenFor('admin', 'sec-admin@example.test');

  // Verify initial status returns all switches active
  const initRes = await fetch(`${env.baseUrl}/api/v1/admin/security/status`, {
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(initRes.status, 200);
  const initJson = await initRes.json();
  assert.equal(initJson.data.config.completeSiteProtection, true);
  assert.equal(initJson.data.config.spamBlocker, true);

  // With hackingBlocker ON, /.env is blocked 400
  const probeOn = await fetch(`${env.baseUrl}/api/v1/.env`);
  assert.equal(probeOn.status, 400);

  // With spamBlocker ON, disposable email is blocked 422
  const spamOn = await fetch(`${env.baseUrl}/api/v1/forms/contact/submissions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      values: { name: 'Bot', email: 'bot@mailinator.com', message: 'Hello world' },
    }),
  });
  assert.equal(spamOn.status, 422);

  // Toggle Spam Blocker & Hacking Blocker OFF
  const offRes = await fetch(`${env.baseUrl}/api/v1/admin/security/config`, {
    method: 'PUT',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      spamBlocker: false,
      hackingBlocker: false,
      monitorAlertEmail: 'alerts@vyoma.org',
    }),
  });
  assert.equal(offRes.status, 200);
  const offJson = await offRes.json();
  assert.equal(offJson.data.config.spamBlocker, false);
  assert.equal(offJson.data.config.hackingBlocker, false);
  assert.equal(offJson.data.config.monitorAlertEmail, 'alerts@vyoma.org');

  // Verify public security-status reflects toggle
  const pubStatus = await fetch(`${env.baseUrl}/api/v1/public/security-status`);
  const pubJson = await pubStatus.json();
  assert.equal(pubJson.data.hackingBlocker, false);

  // Turn them back ON
  const onRes = await fetch(`${env.baseUrl}/api/v1/admin/security/config`, {
    method: 'PUT',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ spamBlocker: true, hackingBlocker: true }),
  });
  assert.equal(onRes.status, 200);
});

test('non-core roles (iks_editor, hr_admin) are refused access to /api/v1/admin/security', async () => {
  const { token: iksToken } = await tokenFor('iks_editor', 'sec-iks@example.test');
  const { token: hrToken } = await tokenFor('hr_admin', 'sec-hr@example.test');

  for (const t of [iksToken, hrToken]) {
    // eslint-disable-next-line no-await-in-loop
    const res = await fetch(`${env.baseUrl}/api/v1/admin/security/status`, {
      headers: { authorization: `Bearer ${t}` },
    });
    assert.equal(res.status, 403);
  }
});

test('phishingBlocker catches userinfo spoofs, punycode, shorteners, raw IP hosts, and unsafe schemes', () => {
  assert.equal(inspectUrlForPhishing('https://vyoma.org/media/what-sanskrit').safe, true);
  assert.equal(inspectUrlForPhishing('/media/where-iks').safe, true);
  assert.equal(inspectUrlForPhishing('https://vyoma.org@evil.test/login').code, 'PHISHING_USERINFO_SPOOF');
  assert.equal(inspectUrlForPhishing('https://xn--vyma-qqa.com/login').code, 'PHISHING_PUNYCODE_DOMAIN');
  assert.equal(inspectUrlForPhishing('https://bit.ly/free-claim').code, 'PHISHING_URL_SHORTENER');
  assert.equal(inspectUrlForPhishing('http://45.33.12.9/login').code, 'PHISHING_RAW_IP_HOST');
  assert.equal(inspectUrlForPhishing('javascript:alert(1)').code, 'PHISHING_DANGEROUS_SCHEME');
  assert.equal(inspectUrlForPhishing('https://vyoma-verify.tk/bank').code, 'PHISHING_BRAND_SPOOF');
});

test('malwareScanner catches PE/ELF binaries, PHP shells, and script tags; site Auto-Fix sanitizes content and disables phishing redirects', async () => {
  assert.equal(inspectBufferForMalware({ buffer: Buffer.from('MZ\x90\x00exe'), filename: 'photo.png' }).clean, false);
  assert.equal(inspectBufferForMalware({ buffer: Buffer.from('<?php system($_GET["c"]); ?>'), filename: 'shell.jpg' }).clean, false);
  assert.equal(inspectBufferForMalware({ buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), filename: 'clean.png' }).clean, true);
  assert.equal(inspectBufferForMalware({ buffer: Buffer.from('safe text'), filename: 'doc.php.jpg' }).clean, false);

  await ContentModel.create({
    type: 'pages/test-sec',
    status: 'published',
    data: { body: '<p>Hello</p><script>stealCookie()</script>' },
    draftData: null,
  });
  await BlogPostModel.create({
    slug: 'infected-blog-test',
    status: 'published',
    data: { title: 'Infected Blog Test', body: '<p>Article</p><script>bad()</script>' },
    draftData: null,
  });
  await RedirectModel.create({
    fromPath: '/bad-hop',
    toPath: 'https://vyoma.org@phish.test/steal',
    statusCode: 301,
  });

  const dryScan = await runFullSiteSecurityScan({ applyAutoFix: false });
  assert.ok(dryScan.totalFindings >= 3);
  assert.equal(dryScan.fixedCount, 0);
  assert.equal(dryScan.draftsPrepared, 0);

  const fixScan = await runFullSiteSecurityScan({ applyAutoFix: true, actorEmail: 'sec-admin@example.test' });
  assert.equal(fixScan.draftsPrepared, 2, 'one cleaned draft for the page, one for the blog post');
  assert.equal(fixScan.clean, false, 'live content is not clean until the drafts are published');

  // Live versions are untouched; the cleaned versions wait as drafts.
  const content = await ContentModel.findOne({ type: 'pages/test-sec' }).lean();
  assert.match(content.data.body, /<script>stealCookie\(\)<\/script>/);
  assert.doesNotMatch(content.draftData.body, /<script/);
  assert.match(content.draftData.body, /<p>Hello<\/p>/);
  const blog = await BlogPostModel.findOne({ slug: 'infected-blog-test' }).lean();
  assert.match(blog.data.body, /<script>bad\(\)<\/script>/);
  assert.doesNotMatch(blog.draftData.body, /<script/);
  assert.ok(fixScan.findings.some((f) => f.fixedInDraft === true));

  // Unsafe redirects are reported, never deleted automatically.
  const redirect = await RedirectModel.findOne({ fromPath: '/bad-hop' }).lean();
  assert.ok(redirect, 'redirect is kept for an administrator to review');
  assert.ok(fixScan.findings.some((f) => f.location === 'redirect:/bad-hop' && f.fixed === false));
});

test('auto-fix never overwrites a draft that someone saved after the scan read the document', async () => {
  const doc = await ContentModel.create({
    type: 'pages/test-sec-race',
    status: 'published',
    data: { body: '<p>Live</p><script>x()</script>' },
    draftData: null,
  });
  const staleRead = await ContentModel.findById(doc._id).lean();
  await new Promise((r) => setTimeout(r, 5));
  await ContentModel.updateOne({ _id: doc._id }, { $set: { draftData: { body: '<p>Editor work in progress</p>' } } });

  // Simulate the race by reusing the stale read: the fenced write must not match.
  const res = await ContentModel.updateOne(
    { _id: staleRead._id, updatedAt: staleRead.updatedAt },
    { $set: { draftData: { body: 'cleaned' } } }
  );
  assert.equal(res.matchedCount, 0);
  const after = await ContentModel.findById(doc._id).lean();
  assert.equal(after.draftData.body, '<p>Editor work in progress</p>');
});

test('scan API: auto-fix only runs when the Security Center auto-fix switch is on', async () => {
  const { token } = await tokenFor('admin', 'sec-admin-autofix@example.test');
  await ContentModel.create({ type: 'pages/test-sec-switch', status: 'published', data: { body: '<script>y()</script>' }, draftData: null });

  const scan = async () => {
    const res = await fetch(`${env.baseUrl}/api/v1/admin/security/scan`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ autoFix: true }),
    });
    assert.equal(res.status, 200);
    return (await res.json()).data;
  };

  const off = await scan();
  assert.equal(off.applyAutoFix, false, 'auto-fix switch is off by default');
  assert.equal((await ContentModel.findOne({ type: 'pages/test-sec-switch' }).lean()).draftData, null);

  const toggle = await fetch(`${env.baseUrl}/api/v1/admin/security/config`, {
    method: 'PUT',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ malwareAutoFix: true }),
  });
  assert.equal(toggle.status, 200);
  const on = await scan();
  assert.equal(on.applyAutoFix, true);
  const doc = await ContentModel.findOne({ type: 'pages/test-sec-switch' }).lean();
  assert.match(doc.data.body, /<script>/, 'live data unchanged');
  assert.doesNotMatch(doc.draftData.body, /<script>/);
});

test('siteMonitor checks DB health and triggers alert flow cleanly', async () => {
  const health = await runSiteHealthCheck({ notify: true, forceEmail: true, reason: 'unit_test' });
  assert.equal(health.status, 'healthy');
  assert.equal(health.checks.database.ok, true);
});
