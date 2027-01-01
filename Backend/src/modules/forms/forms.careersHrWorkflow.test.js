import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import nodemailer from 'nodemailer';
import { formsAdminRouter } from './forms.admin.routes.js';
import { formsRouter } from './forms.routes.js';
import { FormSubmissionModel } from './formSubmission.model.js';
import { FormResumeModel } from './formResume.model.js';
import { errorHandler } from '../../middleware/errorHandler.js';
import { env } from '../../config/env.js';

let mem;
let server;
let baseUrl;
const originalCreateTransport = nodemailer.createTransport;
const originalSmtp = { ...env.smtp };
const sentEmails = [];

const user = (roleKey, permissions) => ({
  id: String(new mongoose.Types.ObjectId()),
  email: `${roleKey}@vyoma.test`,
  roleKey,
  permissions,
});

const USERS = {
  super: user('super_admin', ['*']),
  hr: user('hr_admin', ['hr:dashboard', 'forms:hr:read', 'forms:hr:update', 'forms:hr:export']),
  marketing: user('marketing_admin', ['marketing:dashboard', 'forms:marketing:read', 'forms:marketing:update']),
};

const VALID_PDF_BASE64 = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n', 'utf8').toString('base64');

async function request(userKey, method, path, body) {
  const headers = { 'content-type': 'application/json' };
  if (userKey) headers['x-test-user'] = userKey;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, headers: res.headers, text, json };
}

before(async () => {
  mem = await MongoMemoryServer.create();
  await mongoose.connect(mem.getUri());
  nodemailer.createTransport = () => ({
    sendMail: async (msg) => {
      sentEmails.push(msg);
      return { messageId: `msg-${sentEmails.length}` };
    },
  });
  Object.assign(env.smtp, {
    host: 'smtp.stub.invalid',
    port: 587,
    user: 'noreply@vyoma.test',
    pass: 'secret',
    from: 'noreply@vyoma.test',
    secure: false,
  });

  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use((req, _res, next) => {
    const key = req.get('x-test-user');
    if (key) req.user = USERS[key];
    next();
  });
  app.use('/api/v1/forms', formsRouter);
  app.use('/api/v1/admin/forms', formsAdminRouter);
  app.use(errorHandler);
  server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(async () => {
  nodemailer.createTransport = originalCreateTransport;
  Object.assign(env.smtp, originalSmtp);
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mem.stop();
});

beforeEach(async () => {
  sentEmails.length = 0;
  await mongoose.connection.dropDatabase();
});

test('careers submission saves resume in FormResumeModel, strips base64 from submission, notifies HR with attachment, and sends thank-you auto-reply', async () => {
  const res = await request(null, 'POST', '/forms/contact/submissions', {
    sourceUrl: '/join-us/careers',
    values: {
      name: 'Ananya Sharma',
      email: 'ananya@example.test',
      subject: 'Careers',
      appliedRole: 'Senior Linguist',
      experienceLevel: 'Experienced',
      organization: 'Sanskrit Research Inst.',
      message: 'Applying for Senior Linguist role with 6 years experience.',
      resume: {
        filename: 'Ananya_Resume.pdf',
        mimeType: 'application/pdf',
        contentBase64: VALID_PDF_BASE64,
      },
    },
  });
  assert.equal(res.status, 201);
  const sub = await FormSubmissionModel.findById(res.json.data.submissionId).lean();
  assert.equal(sub.values.subject, 'Careers: Senior Linguist');
  assert.equal(sub.values.appliedRole, 'Senior Linguist');
  assert.equal(sub.values.experienceLevel, 'Experienced');
  assert.equal(sub.values.resume.filename, 'Ananya_Resume.pdf');
  assert.equal(sub.values.resume.contentBase64, undefined);
  assert.equal(sub.autoReplySent, true);

  const resumeDoc = await FormResumeModel.findById(sub.values.resume.resumeId);
  assert.ok(resumeDoc);
  assert.equal(resumeDoc.filename, 'Ananya_Resume.pdf');

  // 1 admin notification + 1 thank-you auto-reply to applicant
  assert.equal(sentEmails.length, 2);
  const adminMail = sentEmails.find((m) => m.to === 'support@vyomalabs.in');
  const autoReply = sentEmails.find((m) => m.to === 'ananya@example.test');
  assert.ok(adminMail);
  assert.equal(adminMail.attachments[0].filename, 'Ananya_Resume.pdf');
  assert.ok(autoReply);
  assert.match(autoReply.subject, /Thank you for applying for Senior Linguist/);
  assert.match(autoReply.html, /Ananya Sharma/);
});

test('spoofed HTML bytes uploaded with application/pdf mimeType are rejected with 422', async () => {
  const spoofed = Buffer.from('<script>alert(1)</script>', 'utf8').toString('base64');
  const res = await request(null, 'POST', '/forms/contact/submissions', {
    values: {
      name: 'Ravi Kumar',
      email: 'ravi@example.test',
      subject: 'Careers',
      appliedRole: 'Web Developer',
      experienceLevel: 'Fresher',
      message: 'My resume is attached.',
      resume: {
        filename: 'fake.pdf',
        mimeType: 'application/pdf',
        contentBase64: spoofed,
      },
    },
  });
  assert.equal(res.status, 422);
  assert.equal(await FormSubmissionModel.countDocuments(), 0);
});

test('HR role summary, role/experience/resume filters, CSV export, resume download, and individual reply email all enforce department scope', async () => {
  // Seed 2 Careers + 1 Marketing submission
  await request(null, 'POST', '/forms/contact/submissions', {
    values: {
      name: 'Kiran Rao',
      email: 'kiran@example.test',
      subject: 'Careers: Senior Linguist',
      appliedRole: 'Senior Linguist',
      experienceLevel: 'Experienced',
      organization: 'Indic Labs',
      message: 'Linguist application.',
      resume: { filename: 'kiran.pdf', mimeType: 'application/pdf', contentBase64: VALID_PDF_BASE64 },
    },
  });
  const fresherRes = await request(null, 'POST', '/forms/contact/submissions', {
    values: {
      name: 'Meera Nair',
      email: 'meera@example.test',
      subject: 'Careers: Web Developer',
      appliedRole: 'Web Developer',
      experienceLevel: 'Fresher',
      message: 'Fresh graduate applying.',
    },
  });
  const mktRes = await request(null, 'POST', '/forms/contact/submissions', {
    values: {
      name: 'Press Lead',
      email: 'press@example.test',
      subject: 'Press & media',
      message: 'Media request',
    },
  });

  // 1. HR role summary excludes Marketing submission
  const summary = await request('hr', 'GET', '/admin/forms/roles-summary');
  assert.equal(summary.status, 200);
  assert.equal(summary.json.data.totalApplications, 2);
  assert.equal(summary.json.data.totalWithResumes, 1);
  assert.equal(summary.json.data.fresherCount, 1);
  assert.equal(summary.json.data.experiencedCount, 1);
  assert.deepEqual(
    summary.json.data.roles.map((r) => [r.role, r.total, r.resumeCount]),
    [
      ['Senior Linguist', 1, 1],
      ['Web Developer', 1, 0],
    ]
  );

  // 2. Role, experience, and hasResume filters work inside HR scope
  const linguistList = await request('hr', 'GET', '/admin/forms?role=Senior+Linguist&experience=Experienced&hasResume=true');
  assert.equal(linguistList.status, 200);
  assert.equal(linguistList.json.data.length, 1);
  const kiranId = linguistList.json.data[0]._id;

  // 3. HR can download resume for HR submission, but marketing gets 404
  const resumeDl = await request('hr', 'GET', `/admin/forms/${kiranId}/resume?inline=1`);
  assert.equal(resumeDl.status, 200);
  assert.match(resumeDl.headers.get('content-type'), /application\/pdf/);
  assert.match(resumeDl.text, /^%PDF-1\.4/);

  const mktResumeForbidden = await request('marketing', 'GET', `/admin/forms/${kiranId}/resume`);
  assert.equal(mktResumeForbidden.status, 404);

  // 4. CSV export contains filtered HR rows with role/experience/resume metadata
  const csvRes = await request('hr', 'GET', '/admin/forms/export?role=Senior+Linguist');
  assert.equal(csvRes.status, 200);
  assert.match(csvRes.headers.get('content-type'), /text\/csv/);
  assert.match(csvRes.text, /Kiran Rao/);
  assert.match(csvRes.text, /Senior Linguist/);
  assert.match(csvRes.text, /kiran\.pdf/);
  assert.doesNotMatch(csvRes.text, /Press Lead/);

  // 5. HR can send individual email reply to an HR applicant, not to a Marketing enquiry
  sentEmails.length = 0;
  const replyOk = await request('hr', 'POST', `/admin/forms/${fresherRes.json.data.submissionId}/reply`, {
    subject: 'Interview Invitation – Web Developer',
    message: 'Namaste Meera, we would like to schedule your interview.',
  });
  assert.equal(replyOk.status, 200);
  assert.equal(replyOk.json.data.sent, true);
  assert.equal(replyOk.json.data.submission.status, 'handled');
  assert.equal(replyOk.json.data.submission.replyHistory.length, 1);
  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].to, 'meera@example.test');
  assert.equal(sentEmails[0].replyTo, 'hr_admin@vyoma.test');

  const mktReplyForbidden = await request('hr', 'POST', `/admin/forms/${mktRes.json.data.submissionId}/reply`, {
    subject: 'Hi',
    message: 'Hello',
  });
  assert.equal(mktReplyForbidden.status, 404);
});
