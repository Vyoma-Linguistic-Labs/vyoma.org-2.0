// Single source of truth for where public website form notifications go.
//
// Management requirement (QA, 28 Dec 2026): every public enquiry and
// application form submitted through POST /api/v1/forms/:formKey/submissions
// -- the Contact page form, the shared "Get in touch" modal opened from every
// "Contact our team" / "Apply Now" / "Partner with us" button (including the
// Internship and Our Work pages), the CSR Partner Enquiry form and the
// newsletter sign-up notification -- is delivered to the organisational
// support inbox.
//
// The recipient is deliberately NOT read from Settings.contactInboxEmail any
// more: that stored value previously took precedence over this address, so a
// personal mailbox saved there (it was seeded with one) silently received
// every public submission. A stored setting can no longer redirect public
// form mail; changing this recipient is a reviewed code change.
//
// Scope: only the admin notification for public form submissions. OTP,
// password reset, donation receipts/acknowledgements, the newsletter welcome
// email (sent to the subscriber), scheduled Analytics reports and the
// finance contact address (Settings.financeContactEmail, accounts@) are
// separate workflows and are not routed through here.
export const PUBLIC_FORM_RECIPIENT = 'support@vyomalabs.in';

// Same address check the submission validator applies (forms.controller.js).
// No whitespace is allowed anywhere, so a value that passes can never carry a
// CR/LF into a mail header.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Form keys whose notification is purely informational: the sender is not
// expecting a reply, so no Reply-To is set.
const NO_REPLY_FORM_KEYS = new Set(['newsletter']);

export function resolvePublicFormRecipient() {
  return PUBLIC_FORM_RECIPIENT;
}

// The submitter's own address, so staff can answer an enquiry directly with
// "Reply". The message is still sent from the configured, authenticated
// sender account (SMTP_FROM / GMAIL_OAUTH_USER) -- only Reply-To changes.
export function resolvePublicFormReplyTo(formKey, values) {
  if (NO_REPLY_FORM_KEYS.has(formKey)) return undefined;
  const email = typeof values?.email === 'string' ? values.email.trim() : '';
  return EMAIL_RE.test(email) ? email : undefined;
}
