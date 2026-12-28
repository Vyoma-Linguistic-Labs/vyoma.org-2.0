// Turns a failed public form submission (the error thrown by
// services/apiClient.js: { status, code, fieldErrors, networkError }) into
// messages this frontend owns. The server's own `message` text and its
// field-error strings are never displayed: only the recognised error CODE
// and the NAMES of rejected fields are read, and every word shown comes from
// this file or from the calling form.
//
// Used by the shared "Get in touch" modal (components/forms/ContactForm.jsx),
// the Contact page form (components/sections/contact/ContactPageForm.jsx) and
// the CSR Partner Enquiry form (components/sections/joinUs/CSRProjectsBoard.jsx).
// The newsletter form keeps its own handling.

export const GENERIC_SUBMISSION_ERROR = 'Something went wrong. Please try again.';

export const DUPLICATE_SUBMISSION_ERROR = "You've already sent this message. Please wait a few minutes before sending it again.";

export const RATE_LIMIT_ERROR = 'Too many submissions in a short time. Please wait a few minutes and try again.';

export const REJECTED_SUBMISSION_ERROR =
  "We couldn't accept this submission. Please check your details, remove any promotional links, and try again.";

export const VALIDATION_SUMMARY_ERROR = 'Please check the highlighted fields.';

export const PERMANENT_EMAIL_ERROR = 'Please use a permanent email address.';

const NETWORK_ERROR = 'We could not reach the server. Please check your connection and try again.';

// Anti-spam outcomes that are reported with one neutral message, so the
// response never explains which check rejected the submission.
const SPAM_CODES = new Set(['SPAM_HONEYPOT', 'SPAM_TOO_FAST', 'SPAM_LINKS_DETECTED', 'SPAM_CONTENT_DETECTED', 'SPAM_CHAR_FLOOD']);
const RATE_LIMIT_CODES = new Set(['RATE_LIMITED', 'SPAM_EMAIL_RATE_LIMIT']);

/**
 * @param {unknown} err  the error thrown by submitForm()
 * @param {Record<string, [string, string]>} fieldMap  server field name ->
 *   [this form's field key, this form's own message for that field]
 * @param {{ fallback?: string }} [options]  the form's own generic message
 * @returns {{ message: string, fieldErrors: Record<string, string> }}
 */
export function describeSubmissionError(err, fieldMap = {}, { fallback = GENERIC_SUBMISSION_ERROR } = {}) {
  const code = err && typeof err === 'object' && typeof err.code === 'string' ? err.code : null;

  if (code === 'SPAM_DUPLICATE_SUBMISSION') return { message: DUPLICATE_SUBMISSION_ERROR, fieldErrors: {} };
  if (code && RATE_LIMIT_CODES.has(code)) return { message: RATE_LIMIT_ERROR, fieldErrors: {} };

  if (code === 'DISPOSABLE_EMAIL_BLOCKED') {
    const [key] = fieldMap.email || [];
    return key
      ? { message: VALIDATION_SUMMARY_ERROR, fieldErrors: { [key]: PERMANENT_EMAIL_ERROR } }
      : { message: PERMANENT_EMAIL_ERROR, fieldErrors: {} };
  }
  if (code && SPAM_CODES.has(code)) return { message: REJECTED_SUBMISSION_ERROR, fieldErrors: {} };

  if (code === 'VALIDATION_ERROR') {
    const rejected = err.fieldErrors && typeof err.fieldErrors === 'object' && !Array.isArray(err.fieldErrors) ? Object.keys(err.fieldErrors) : [];
    const fieldErrors = {};
    for (const name of rejected) {
      const mapped = Object.prototype.hasOwnProperty.call(fieldMap, name) ? fieldMap[name] : null;
      if (mapped) fieldErrors[mapped[0]] = mapped[1];
    }
    if (Object.keys(fieldErrors).length) return { message: VALIDATION_SUMMARY_ERROR, fieldErrors };
    return { message: fallback, fieldErrors: {} };
  }

  if (err && typeof err === 'object' && err.networkError === true) return { message: NETWORK_ERROR, fieldErrors: {} };
  return { message: fallback, fieldErrors: {} };
}
