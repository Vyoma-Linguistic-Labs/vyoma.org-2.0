import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  RESUME_MAX_BYTES,
  isCareerApplicationTopic,
  extractRoleFromSubject,
  buildAppliedRoleOptions,
  validateResumeFileMeta,
  formatFileSize,
} from './careerApplicationForm.mjs';

test('isCareerApplicationTopic matches Careers and Internships only', () => {
  assert.equal(isCareerApplicationTopic('Careers'), true);
  assert.equal(isCareerApplicationTopic('Careers: Senior Linguist'), true);
  assert.equal(isCareerApplicationTopic('Internships - Web Dev'), true);
  assert.equal(isCareerApplicationTopic('General inquiry'), false);
  assert.equal(isCareerApplicationTopic('Donation query'), false);
});

test('extractRoleFromSubject parses role name from subject prefixes', () => {
  assert.equal(extractRoleFromSubject('Careers: Senior Linguist'), 'Senior Linguist');
  assert.equal(extractRoleFromSubject('Internships - Research Intern'), 'Research Intern');
  assert.equal(extractRoleFromSubject('Careers'), '');
});

test('buildAppliedRoleOptions deduplicates preselected role with active CMS roles', () => {
  assert.deepEqual(
    buildAppliedRoleOptions(['Senior Linguist', 'Web Developer'], 'senior linguist'),
    ['senior linguist', 'Web Developer']
  );
  assert.deepEqual(
    buildAppliedRoleOptions(['Web Developer'], 'Senior Linguist'),
    ['Senior Linguist', 'Web Developer']
  );
});

test('validateResumeFileMeta enforces PDF/DOC/DOCX types and 2.5 MB size cap', () => {
  assert.equal(validateResumeFileMeta({ name: 'cv.pdf', type: 'application/pdf', size: 120000 }), null);
  assert.equal(validateResumeFileMeta({ name: 'cv.docx', type: '', size: 120000 }), null);
  assert.match(validateResumeFileMeta({ name: 'hack.html', type: 'text/html', size: 500 }), /PDF, DOC, or DOCX/);
  assert.match(validateResumeFileMeta({ name: 'big.pdf', type: 'application/pdf', size: RESUME_MAX_BYTES + 1 }), /2\.5 MB/);
});

test('formatFileSize formats bytes cleanly', () => {
  assert.equal(formatFileSize(145000), '142 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB');
});
