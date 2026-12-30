import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspectEdgeRequest, inspectEdgeRedirectDestination } from './securityWaf.js';

test('edge WAF blocks probes, SQLi/XSS injections, and phishing parameters by default', () => {
  assert.equal(inspectEdgeRequest('/.env', '').reason, 'EDGE_WAF_PROBE');
  assert.equal(inspectEdgeRequest('/blog', '?q=%3Cscript%3Ealert(1)').reason, 'EDGE_WAF_INJECTION');
  assert.equal(inspectEdgeRequest('/login', '?next=//evil.example').reason, 'EDGE_WAF_PHISHING');
  assert.equal(inspectEdgeRequest('/donate', '?return=https://vyoma.org@evil.example/steal').reason, 'EDGE_WAF_PHISHING');
  assert.equal(inspectEdgeRequest('/media/where-iks', '').blocked, false);
});

test('edge WAF switches off cleanly when Admin disables completeSiteProtection or individual blockers', () => {
  assert.equal(inspectEdgeRequest('/.env', '', { completeSiteProtection: false }).blocked, false);
  assert.equal(inspectEdgeRequest('/.env', '', { hackingBlocker: false }).blocked, false);
  assert.equal(inspectEdgeRequest('/login', '?next=//evil.example', { phishingBlocker: false }).blocked, false);
});

test('inspectEdgeRedirectDestination blocks open/phishing redirect destinations', () => {
  assert.equal(inspectEdgeRedirectDestination('/blog/new-slug').safe, true);
  assert.equal(inspectEdgeRedirectDestination('https://www.sanskritfromhome.org/').safe, true);
  assert.equal(inspectEdgeRedirectDestination('//evil.com/login').safe, false);
  assert.equal(inspectEdgeRedirectDestination('https://vyoma.org@evil.com').safe, false);
  assert.equal(inspectEdgeRedirectDestination('https://xn--vyma-abc.com').safe, false);
  assert.equal(inspectEdgeRedirectDestination('javascript:alert(1)').safe, false);
});
