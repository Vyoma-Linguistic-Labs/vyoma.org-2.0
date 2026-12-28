// Shared public form error handling: recognised API error codes become
// messages this frontend owns; the server's own text is never shown.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  describeSubmissionError,
  GENERIC_SUBMISSION_ERROR,
  DUPLICATE_SUBMISSION_ERROR,
  RATE_LIMIT_ERROR,
  REJECTED_SUBMISSION_ERROR,
  VALIDATION_SUMMARY_ERROR,
  PERMANENT_EMAIL_ERROR,
} from './formSubmissionErrors.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const SERVER_TEXT = 'Too many similar submissions detected (fingerprint abc123, window 300000ms)';
const apiError = (status, code, fieldErrors) => Object.assign(new Error(SERVER_TEXT), { status, code, fieldErrors });
const MAP = { name: ['name', 'Name msg'], email: ['email', 'Email msg'], message: ['comment', 'Comment msg'] };

test('duplicate submission gets its own message', () => {
  assert.equal(DUPLICATE_SUBMISSION_ERROR, "You've already sent this message. Please wait a few minutes before sending it again.");
  assert.deepEqual(describeSubmissionError(apiError(429, 'SPAM_DUPLICATE_SUBMISSION'), MAP), { message: DUPLICATE_SUBMISSION_ERROR, fieldErrors: {} });
});

test('IP and per-email rate limits share one wait-and-retry message', () => {
  for (const code of ['RATE_LIMITED', 'SPAM_EMAIL_RATE_LIMIT']) {
    assert.deepEqual(describeSubmissionError(apiError(429, code), MAP), { message: RATE_LIMIT_ERROR, fieldErrors: {} });
  }
});

test('anti-spam rejections share one neutral message that names no check', () => {
  for (const code of ['SPAM_HONEYPOT', 'SPAM_TOO_FAST', 'SPAM_LINKS_DETECTED', 'SPAM_CONTENT_DETECTED', 'SPAM_CHAR_FLOOD']) {
    assert.deepEqual(describeSubmissionError(apiError(422, code), MAP), { message: REJECTED_SUBMISSION_ERROR, fieldErrors: {} });
  }
  assert.doesNotMatch(REJECTED_SUBMISSION_ERROR, /honeypot|spam|too fast|fingerprint/i);
});

test('a disposable email is marked on the email field', () => {
  assert.deepEqual(describeSubmissionError(apiError(422, 'DISPOSABLE_EMAIL_BLOCKED'), MAP), { message: VALIDATION_SUMMARY_ERROR, fieldErrors: { email: PERMANENT_EMAIL_ERROR } });
});

test('server field errors are shown under the mapped fields, in the form\'s own words', () => {
  const r = describeSubmissionError(apiError(422, 'VALIDATION_ERROR', { name: 'server name text', message: 'server message text', unknownField: 'x' }), MAP);
  assert.deepEqual(r, { message: VALIDATION_SUMMARY_ERROR, fieldErrors: { name: 'Name msg', comment: 'Comment msg' } });
});

test('a validation error on no mapped field falls back to the generic message', () => {
  assert.deepEqual(describeSubmissionError(apiError(422, 'VALIDATION_ERROR', { organization: 'Too long.' }), MAP), { message: GENERIC_SUBMISSION_ERROR, fieldErrors: {} });
  assert.deepEqual(describeSubmissionError(apiError(422, 'VALIDATION_ERROR', ['name']), MAP), { message: GENERIC_SUBMISSION_ERROR, fieldErrors: {} });
});

test('unexpected errors keep the form\'s own generic fallback', () => {
  for (const err of [apiError(500, 'INTERNAL'), apiError(404, undefined), new Error('boom'), null, undefined, 'x', { code: 42 }]) {
    assert.deepEqual(describeSubmissionError(err, MAP, { fallback: 'Form fallback.' }), { message: 'Form fallback.', fieldErrors: {} });
  }
  assert.equal(describeSubmissionError(new Error('x')).message, GENERIC_SUBMISSION_ERROR);
});

test('a network failure says the server could not be reached', () => {
  const err = Object.assign(new Error('Unable to reach the server.'), { networkError: true });
  assert.match(describeSubmissionError(err, MAP).message, /could not reach the server/);
});

test('the server\'s own message text never appears in any outcome', () => {
  const codes = ['SPAM_DUPLICATE_SUBMISSION', 'RATE_LIMITED', 'SPAM_EMAIL_RATE_LIMIT', 'SPAM_HONEYPOT', 'DISPOSABLE_EMAIL_BLOCKED', 'VALIDATION_ERROR', 'INTERNAL', undefined];
  for (const code of codes) {
    const r = describeSubmissionError(apiError(422, code, { name: SERVER_TEXT }), MAP);
    assert.ok(!JSON.stringify(r).includes(SERVER_TEXT), `${code}: server text leaked`);
  }
});

test('the three forms use the shared mapping; the newsletter form does not', () => {
  for (const rel of ['components/forms/ContactForm.jsx', 'components/sections/contact/ContactPageForm.jsx', 'components/sections/joinUs/CSRProjectsBoard.jsx']) {
    const src = read(rel);
    assert.match(src, /import \{ describeSubmissionError \} from '@\/lib\/formSubmissionErrors\.mjs';/, rel);
    assert.match(src, /setSubmitError\(failure\.message\);/, rel);
    assert.match(src, /setFieldErrors\(\(prev\) => \(\{ \.\.\.prev, \.\.\.failure\.fieldErrors \}\)\)/, rel);
    assert.doesNotMatch(src, /err\.message|err\.fieldErrors\[/, `${rel}: server text must not reach the UI`);
  }
  assert.doesNotMatch(read('components/sections/media/NewsletterSubscribeForm.jsx'), /formSubmissionErrors/);
});

test('the CSR form keeps its own generic wording and announces errors', () => {
  const src = read('components/sections/joinUs/CSRProjectsBoard.jsx');
  assert.match(src, /\{ fallback: 'Something went wrong — please try again\.' \}/);
  assert.match(src, /\{status === 'error' && \(\s*<p role="alert" className="font-sans text-sm text-red-600">\{submitError\}<\/p>/);
  // entered values are cleared only after a successful submission
  const catchIdx = src.indexOf('} catch (err) {', src.indexOf('const handleSubmit'));
  const clearIdx = src.indexOf("setFields({ name: '', email: ''");
  assert.ok(clearIdx > 0 && clearIdx < catchIdx, 'fields are reset only on the success path');
});
