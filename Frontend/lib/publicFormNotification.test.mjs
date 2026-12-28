// Public form notification email in Admin Settings: the displayed recipient
// matches the Backend's central routing, the field is read-only and never
// submitted, and no new change request can be raised for it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PUBLIC_FORM_NOTIFICATION_EMAIL,
  PUBLIC_FORM_NOTIFICATION_LABEL,
  PUBLIC_FORM_NOTIFICATION_HELP,
} from './publicFormNotification.mjs';
import { APPROVAL_TARGETS, targetsFor, targetByKey } from './approvalWorkflow.js';

const frontendRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(frontendRoot, rel), 'utf8');

test('the displayed recipient is the Backend routing recipient (support@vyomalabs.in)', () => {
  const backend = read('../Backend/src/modules/forms/publicFormRouting.js');
  const m = backend.match(/export const PUBLIC_FORM_RECIPIENT = '([^']+)';/);
  assert.ok(m, 'Backend PUBLIC_FORM_RECIPIENT found');
  assert.equal(PUBLIC_FORM_NOTIFICATION_EMAIL, m[1]);
  assert.equal(PUBLIC_FORM_NOTIFICATION_EMAIL, 'support@vyomalabs.in');
});

test('approved label and helper text', () => {
  assert.equal(PUBLIC_FORM_NOTIFICATION_LABEL, 'Public form notification email');
  assert.equal(
    PUBLIC_FORM_NOTIFICATION_HELP,
    'All public website form notifications are sent to this official support email address. This recipient is centrally managed and cannot be changed through Admin Settings.'
  );
});

test('Super Admin SettingsForm shows the recipient read-only and never submits contactInboxEmail', () => {
  const src = read('components/admin/settings/SettingsForm.jsx');
  assert.match(src, /value=\{PUBLIC_FORM_NOTIFICATION_EMAIL\}\s*readOnly/);
  assert.match(src, /\{PUBLIC_FORM_NOTIFICATION_LABEL\}/);
  assert.match(src, /\{PUBLIC_FORM_NOTIFICATION_HELP\}/);
  assert.match(src, /aria-describedby="public-form-notification-email-help"/);
  assert.doesNotMatch(src, /body\.contactInboxEmail/);
  assert.doesNotMatch(src, /setField\('contactInboxEmail'/);
  assert.doesNotMatch(src, /Contact inbox email/);
  // the other Settings fields are still submitted when changed
  for (const field of ['financeContactEmail', 'maintenanceMode', 'socialLinks', 'donationBankDetails']) {
    assert.match(src, new RegExp(`body\\.${field} =`), `${field} still saved`);
  }
});

test('department Settings shows the recipient read-only with no change request for contactInboxEmail', () => {
  const src = read('app/admin/departments/[department]/settings/page.js');
  assert.match(src, /k !== 'socialLinks' && k !== 'contactInboxEmail'/);
  assert.match(src, /'contactInboxEmail' in settings && \(\s*<Card title=\{PUBLIC_FORM_NOTIFICATION_LABEL\}>\s*<ReadOnlyValue value=\{PUBLIC_FORM_NOTIFICATION_EMAIL\} \/>/);
});

test('no new change request is offered for the retired contact inbox target', () => {
  const marketing = { roleKey: 'marketing_admin', department: 'marketing', permissions: ['settings:marketing:change-request', 'settings:marketing:write'] };
  assert.deepEqual(targetsFor(marketing, 'marketing').map((t) => t.key), []);
});

test('the retired target still resolves, so existing requests display and can be reviewed', () => {
  const t = targetByKey('marketing.contact-inbox-email');
  assert.ok(t);
  assert.equal(t.retired, true);
  assert.equal(t.field, 'contactInboxEmail');
  assert.ok(APPROVAL_TARGETS.some((x) => x.key === 'marketing.contact-inbox-email'), 'still listed for filtering existing requests');
  assert.deepEqual(APPROVAL_TARGETS.filter((x) => x.retired).map((x) => x.key), ['marketing.contact-inbox-email'], 'no other target retired');
});

test('a retired request cannot be approved from the review screen (Reject stays)', () => {
  const src = read('app/admin/approvals/[id]/page.js');
  assert.match(src, /\{!target\?\.retired && \(\s*<button type="button" onClick=\{\(\) => setConfirm\('approve'\)\}/);
  assert.match(src, /This setting is retired and no longer used, so this request cannot be approved\. It can still be rejected\./);
  assert.match(src, /onClick=\{\(\) => setConfirm\('reject'\)\}/);
});
