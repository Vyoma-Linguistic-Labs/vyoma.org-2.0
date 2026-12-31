import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CTA_STRIP_DEFINITIONS, ctaStripFieldValues, resolveCtaStrip, setCtaStrip, validateCtaStrips } from './ctaStrips.mjs';

const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');

test('covers exactly the 23 in-scope strips (14 shared settings), each route once', () => {
  const routes = Object.values(CTA_STRIP_DEFINITIONS).flatMap((strips) => Object.values(strips).flatMap((s) => s.usedOn));
  assert.equal(routes.length, 23);
  assert.equal(new Set(routes).size, 23);
  assert.equal(Object.values(CTA_STRIP_DEFINITIONS).reduce((n, s) => n + Object.keys(s).length, 0), 14);
});

test('never saved: every strip renders today\'s exact text and buttons', () => {
  const about = resolveCtaStrip(undefined, 'pages/about', 'support');
  assert.equal(about.badge, 'Support our mission');
  assert.equal(about.heading, 'Help keep Sanskrit alive for the next generation.');
  assert.deepEqual(about.actions.map((a) => [a.kind, a.label, a.subject]), [['donate', 'Donate', undefined], ['contact', 'Partner with us', 'Institutional partnership']]);
  const cred = resolveCtaStrip(undefined, 'pages/credibility', 'partner');
  assert.equal(cred.badge, '');
  assert.deepEqual(cred.actions.map((a) => [a.label, a.subject]), [['Contact our team', undefined]]);
  const impact = resolveCtaStrip(undefined, 'pages/impact', 'csr');
  assert.deepEqual(impact.actions.map((a) => [a.label, a.subject]), [['Get CSR details', 'CSR partnership']]);
  const vol = resolveCtaStrip(undefined, 'pages/join-us', 'volunteer');
  assert.equal(vol.heading, 'Ready to begin your Seva Journey?'); // #117 wording on /people/volunteers
  assert.deepEqual(vol.actions.map((a) => [a.kind, a.label, a.subject]), [['volunteerApply', 'Become a Volunteer', 'Volunteering']]);
});

test('edit, empty-hides, hide whole strip, restore', () => {
  let s = setCtaStrip(undefined, 'pages/about', 'support', { text: { subtext: '' } });
  let r = resolveCtaStrip(s, 'pages/about', 'support');
  assert.equal(r.subtext, '');
  assert.equal(r.heading, 'Help keep Sanskrit alive for the next generation.');
  s = setCtaStrip(s, 'pages/about', 'support', { buttons: { partner: '' } });
  assert.deepEqual(resolveCtaStrip(s, 'pages/about', 'support').actions.map((a) => a.id), ['donate']);
  s = setCtaStrip(s, 'pages/about', 'support', { visible: false });
  assert.equal(resolveCtaStrip(s, 'pages/about', 'support'), null);
  s = setCtaStrip(s, 'pages/about', 'support', { visible: true, text: { subtext: 'Back again' }, buttons: { partner: 'Partner with us' } });
  r = resolveCtaStrip(s, 'pages/about', 'support');
  assert.equal(r.subtext, 'Back again');
  assert.equal(r.actions.length, 2);
  assert.equal(ctaStripFieldValues(s, 'pages/about', 'support').visible, true);
});

test('everything emptied hides the strip; action routing cannot be changed', () => {
  const s = setCtaStrip(undefined, 'pages/faq', 'faq', { text: { badge: '', heading: '', subtext: '' }, buttons: { contact: '' } });
  assert.equal(resolveCtaStrip(s, 'pages/faq', 'faq'), null);
  const tampered = { csr: { heading: 'x', buttons: { csr: 'Go', evil: 'x' }, subject: 'hacked' } };
  const r = resolveCtaStrip(tampered, 'pages/impact', 'csr');
  assert.deepEqual(r.actions.map((a) => [a.id, a.subject]), [['csr', 'CSR partnership']]);
});

test('validation', () => {
  assert.equal(validateCtaStrips(undefined, 'pages/about'), null);
  assert.equal(validateCtaStrips({ support: { heading: '', visible: false } }, 'pages/about'), null);
  assert.match(validateCtaStrips({ support: { heading: 'x'.repeat(161) } }, 'pages/about'), /at most 160/);
  assert.match(validateCtaStrips({ support: { visible: 'no' } }, 'pages/about'), /on or off/);
  assert.match(validateCtaStrips({ support: { buttons: { partner: 'x'.repeat(61) } } }, 'pages/about'), /at most 60/);
  assert.match(validateCtaStrips('bad', 'pages/about'), /invalid/);
});

test('CtaStrip omits an intentionally empty heading', () => {
  assert.match(read('../components/sections/CtaStrip.jsx'), /\{heading && \(/);
});
