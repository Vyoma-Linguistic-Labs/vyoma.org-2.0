// Public form email routing (QA, 28 Dec 2026): every public enquiry and
// application form notification goes to support@vyomalabs.in, never to a
// mailbox stored in Settings.contactInboxEmail.
//
// End to end through the real Express app and the real mailer: the Gmail API
// transport is selected with fake OAuth values and globalThis.fetch is
// stubbed for Google's endpoints only, so the exact MIME message that would
// have been sent is captured and its To / Reply-To / From headers inspected.
// No real email is sent and nothing leaves the process; the database is a
// throwaway in-memory MongoDB.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

const PERSONAL_INBOX = 'qa.personal.inbox@gmail.com';
const SENDER_ACCOUNT = 'qa-sender@example.test';
const GOOGLE_TOKEN = 'https://oauth2.googleapis.com/token';

let mem;
let app;
let server;
let baseUrl;
let env;
let FormSubmissionModel;
let ensureSiteSettings;
let updateSiteSettings;
let resetSpamState;
let resetGmail;
let routing;
let gmailEnvBackup;
let mailProviderBackup;
let originalFetch;
let sent = [];
let gmailSendStatus = 200;

function decodeRaw(raw) {
  return Buffer.from(raw.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
}

function header(mime, name) {
  const m = mime.match(new RegExp(`^${name}: (.*)$`, 'mi'));
  return m ? m[1].trim() : null;
}

before(async () => {
  mem = await MongoMemoryServer.create();
  await mongoose.connect(mem.getUri());
  ({ env } = await import('../../config/env.js'));
  ({ FormSubmissionModel } = await import('./formSubmission.model.js'));
  ({ ensureSiteSettings, updateSiteSettings } = await import('../settings/siteSettingsStore.js'));
  ({ resetSpamState } = await import('../../middleware/spamShield.js'));
  ({ _resetGmailApiMailerStateForTests: resetGmail } = await import('../../services/gmailApiMailer.js'));
  routing = await import('./publicFormRouting.js');
  const { createApp } = await import('../../app.js');
  app = createApp();
  server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  gmailEnvBackup = { ...env.gmailOAuth };
  mailProviderBackup = env.mailProvider;
  env.mailProvider = 'gmail-api';
  Object.assign(env.gmailOAuth, {
    clientId: 'test-client-id.apps.googleusercontent.com',
    clientSecret: 'test-client-secret',
    refreshToken: 'test-refresh-token',
    tokenUri: GOOGLE_TOKEN,
    user: SENDER_ACCOUNT,
  });

  originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    const u = String(url);
    if (u === GOOGLE_TOKEN) {
      return { ok: true, status: 200, json: async () => ({ access_token: 'fake-token', expires_in: 3600 }) };
    }
    if (u.startsWith('https://gmail.googleapis.com/')) {
      if (gmailSendStatus === 'network') throw new TypeError('fetch failed');
      if (gmailSendStatus === 200) sent.push(decodeRaw(JSON.parse(options.body).raw));
      return { ok: gmailSendStatus === 200, status: gmailSendStatus, json: async () => ({ id: 'fake-message-id' }) };
    }
    if (u.startsWith('https://')) throw new Error(`unexpected outbound request in test: ${u}`);
    return originalFetch(url, options);
  };

  // The stored setting holds a personal mailbox, exactly the situation that
  // previously redirected every public submission.
  await ensureSiteSettings({ insertValues: { contactInboxEmail: PERSONAL_INBOX, financeContactEmail: 'accounts@vyomalabs.in' } });
});

after(async () => {
  globalThis.fetch = originalFetch;
  env.mailProvider = mailProviderBackup;
  Object.assign(env.gmailOAuth, gmailEnvBackup);
  resetGmail();
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mem.stop();
});

beforeEach(() => {
  sent = [];
  gmailSendStatus = 200;
  resetSpamState();
});

async function submit(formKey, values, sourceUrl = '/') {
  const res = await originalFetch(`${baseUrl}/api/v1/forms/${formKey}/submissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ values, consent: true, sourceUrl }),
  });
  return { res, body: await res.json() };
}

// One entry per public form / modal entry point. The "Get in touch" modal
// (components/forms/ContactForm.jsx) sends formKey "contact" with the
// subject its opening button passes in.
const PUBLIC_FORMS = [
  { label: 'Contact page form', formKey: 'contact', sourceUrl: '/contact', values: { name: 'Asha Rao', email: 'asha@example.test', reason: 'General enquiry', message: 'Hello from the contact page.' } },
  { label: 'Internship page Apply Now (Get in touch modal)', formKey: 'contact', sourceUrl: '/join-us/internship', values: { name: 'Ravi Kumar', email: 'ravi@example.test', subject: 'Internships', message: 'I would like to apply.' } },
  { label: 'Internship role Apply (Get in touch modal)', formKey: 'contact', sourceUrl: '/join-us/internship', values: { name: 'Meera N', email: 'meera@example.test', subject: 'Internships - Content Writer', message: 'Applying for this role.' } },
  { label: 'Careers role Apply (Get in touch modal)', formKey: 'contact', sourceUrl: '/join-us/careers', values: { name: 'Kiran S', email: 'kiran@example.test', subject: 'Careers: Developer', message: 'Applying for this role.' } },
  { label: 'Our Work Contact our team (Get in touch modal)', formKey: 'contact', sourceUrl: '/our-work', values: { name: 'Lakshmi V', email: 'lakshmi@example.test', subject: 'Institutional partnership', message: 'We would like to partner.' } },
  { label: 'Corpus fund Get in touch (modal)', formKey: 'contact', sourceUrl: '/join-us/corpus-fund', values: { name: 'Gopal R', email: 'gopal@example.test', subject: 'Corpus fund', message: 'Corpus fund question.' } },
  { label: 'Media Contact our team (modal)', formKey: 'contact', sourceUrl: '/media', values: { name: 'Divya P', email: 'divya@example.test', subject: 'Press & media', message: 'Press enquiry.' } },
  { label: 'Testimonial submission (modal)', formKey: 'contact', sourceUrl: '/media/testimonials', values: { name: 'Sita M', email: 'sita@example.test', subject: 'Testimonial submission', message: 'My testimonial.' } },
  { label: 'Donation query (modal)', formKey: 'contact', sourceUrl: '/donate', values: { name: 'Hari T', email: 'hari@example.test', subject: 'Donation query', message: 'A donation question.' } },
  { label: 'CSR Partner Enquiry form', formKey: 'csr-enquiry', sourceUrl: '/join-us/csr-projects', values: { name: 'Uma K', email: 'uma@example.test', organisation: 'Example Ltd', mobile: '+91 98765 43210', projectOfInterest: 'Project A', message: 'CSR enquiry.' } },
];

for (const form of PUBLIC_FORMS) {
  test(`${form.label}: notification goes to support@vyomalabs.in with the submitter as Reply-To, and thank-you auto-reply goes to submitter`, async () => {
    const { res, body } = await submit(form.formKey, { ...form.values }, form.sourceUrl);
    assert.equal(res.status, 201);
    assert.ok(body.data.submissionId);
    assert.equal(sent.length, 2, 'admin notification plus thank-you auto-reply');
    const [mime, autoReplyMime] = sent;
    assert.equal(header(mime, 'To'), 'support@vyomalabs.in');
    assert.equal(header(mime, 'Reply-To'), form.values.email);
    assert.equal(header(mime, 'From'), SENDER_ACCOUNT, 'sender account is unchanged');
    assert.doesNotMatch(mime, /@gmail\.com/i, 'no personal Gmail address anywhere in the message');
    assert.equal(header(autoReplyMime, 'To'), form.values.email);

    const stored = await FormSubmissionModel.findById(body.data.submissionId).lean();
    assert.equal(stored.formKey, form.formKey);
    assert.equal(stored.values.email, form.values.email);
    assert.equal(stored.values.message, form.values.message);
    assert.equal(stored.sourceUrl, form.sourceUrl);
    assert.equal(stored.notificationSent, true);
    assert.equal(stored.autoReplySent, true);
  });
}

test('newsletter sign-up: admin notification goes to support@vyomalabs.in without Reply-To; the welcome email still goes to the subscriber', async () => {
  const { res } = await submit('newsletter', { email: 'reader@example.test' }, '/media/blog');
  assert.equal(res.status, 201);
  assert.equal(sent.length, 2);
  const [adminNotice, welcome] = sent;
  assert.equal(header(adminNotice, 'To'), 'support@vyomalabs.in');
  assert.equal(header(adminNotice, 'Reply-To'), null);
  assert.equal(header(welcome, 'To'), 'reader@example.test', 'subscriber welcome email is unchanged');
});

test('a stored contactInboxEmail (any value) never changes the public form recipient', async () => {
  for (const stored of [PERSONAL_INBOX, 'someone.else@vyomalabs.in', null]) {
    await updateSiteSettings({ contactInboxEmail: stored });
    resetSpamState();
    sent = [];
    const { res } = await submit('contact', { name: 'Tara B', email: `tara.${sent.length}${String(stored).length}@example.test`, message: `Routing check ${stored}` });
    assert.equal(res.status, 201);
    assert.equal(header(sent[0], 'To'), 'support@vyomalabs.in');
  }
  await updateSiteSettings({ contactInboxEmail: PERSONAL_INBOX });
});

test('the stored contactInboxEmail setting itself is preserved (only routing ignores it)', async () => {
  await submit('contact', { name: 'Nila C', email: 'nila@example.test', message: 'Preserve setting check.' });
  const { findSiteSettings } = await import('../settings/siteSettingsStore.js');
  const settings = await findSiteSettings({ select: 'contactInboxEmail financeContactEmail' });
  assert.equal(settings.contactInboxEmail, PERSONAL_INBOX);
  assert.equal(settings.financeContactEmail, 'accounts@vyomalabs.in');
});

test('email delivery failure (provider error) still records the submission and returns success', async () => {
  gmailSendStatus = 500;
  const { res, body } = await submit('contact', { name: 'Fail Case', email: 'fail@example.test', message: 'Provider down.' });
  assert.equal(res.status, 201);
  const stored = await FormSubmissionModel.findById(body.data.submissionId).lean();
  assert.equal(stored.notificationSent, false);
  assert.equal(stored.values.message, 'Provider down.');
});

test('email delivery failure (network error) still records the submission and returns success', async () => {
  gmailSendStatus = 'network';
  const { res, body } = await submit('csr-enquiry', { name: 'Net Case', email: 'net@example.test', organisation: 'Org', mobile: '9876543210', message: 'Network down.' });
  assert.equal(res.status, 201);
  const stored = await FormSubmissionModel.findById(body.data.submissionId).lean();
  assert.equal(stored.notificationSent, false);
});

test('an identical resubmission within the duplicate window is rejected and sends no second email', async () => {
  const values = { name: 'Dup Case', email: 'dup@example.test', subject: 'Internships', message: 'Same message twice.' };
  const first = await submit('contact', { ...values });
  assert.equal(first.res.status, 201);
  const before = await FormSubmissionModel.countDocuments({ 'values.email': 'dup@example.test' });
  const second = await submit('contact', { ...values });
  assert.equal(second.res.status, 429);
  assert.equal(second.body.code, 'SPAM_DUPLICATE_SUBMISSION');
  assert.equal(sent.length, 2, 'only the first submission sent admin notification + auto-reply');
  assert.equal(await FormSubmissionModel.countDocuments({ 'values.email': 'dup@example.test' }), before);
});

test('validation failures send no email and store nothing', async () => {
  const count = await FormSubmissionModel.countDocuments();
  const { res } = await submit('contact', { name: 'No Message', email: 'nomsg@example.test', message: '' });
  assert.equal(res.status, 422);
  assert.equal(sent.length, 0);
  assert.equal(await FormSubmissionModel.countDocuments(), count);
});

test('the public settings API still does not expose contactInboxEmail', async () => {
  const res = await originalFetch(`${baseUrl}/api/v1/public/settings`);
  const text = await res.text();
  assert.equal(res.status, 200);
  assert.match(text, /accounts@vyomalabs\.in/, 'public finance contact is still served');
  assert.doesNotMatch(text, /contactInboxEmail/);
  assert.doesNotMatch(text, new RegExp(PERSONAL_INBOX.replace('.', '\\.')));
});

test('resolvePublicFormReplyTo: only a valid submitter address, never for newsletter', () => {
  assert.equal(routing.resolvePublicFormReplyTo('contact', { email: ' a@example.test ' }), 'a@example.test');
  assert.equal(routing.resolvePublicFormReplyTo('contact', { email: 'bad\r\nBcc: x@example.test' }), undefined);
  assert.equal(routing.resolvePublicFormReplyTo('contact', { email: 42 }), undefined);
  assert.equal(routing.resolvePublicFormReplyTo('newsletter', { email: 'a@example.test' }), undefined);
  assert.equal(routing.resolvePublicFormRecipient(), 'support@vyomalabs.in');
});
