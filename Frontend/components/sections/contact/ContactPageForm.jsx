'use client';

import { useId, useState } from 'react';
import { useRef } from 'react';
import { Button } from '@/components/common/Button';
import { submitForm } from '@/services/formService';
import { describeSubmissionError } from '@/lib/formSubmissionErrors.mjs';
import { resolveContactSuccessContent } from '@/components/forms/contactSuccessContent.mjs';
import { trackContactPageSuccess } from '@/components/analytics/formTracking.mjs';
import { useModal } from '@/components/layout/ModalProvider';
import {
  buildAppliedRoleOptions,
  formatFileSize,
  isCareerApplicationTopic,
  readResumeAsPayload,
  validateResumeFileMeta,
} from '@/lib/careerApplicationForm.mjs';
import { resolveContactText } from '@/lib/contactPageText.mjs';

const field =
  'w-full box-border font-sans text-[15px] text-charcoal border border-vyoma-blue/20 rounded-xl px-4 py-3 bg-sky-tint/35 placeholder:text-charcoal/45 transition-all focus:border-vyoma-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-vyoma-blue/20';
const label = 'block font-sans text-xs font-bold uppercase tracking-wide text-vyoma-blue-deep mb-1.5';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Unicode letters (any language/script) plus spaces, apostrophes (straight
// or curly), and hyphens — must start with a letter. Deliberately excludes
// digits and other punctuation.
const NAME_RE = /^\p{L}[\p{L}\s'’-]*$/u;
const MESSAGE_MAX_LENGTH = 2000;
const OTHER_ROLE_OPTION = 'Other / Open Application';

// `text`: the page's resolved CONTACT_TEXT (lib/contactPageText.mjs) -- visible
// labels, placeholders, button text and the response note only. Validation,
// error and success messages and the submission itself stay in code.
export function ContactPageForm({ reasons, text }) {
  const t = text || resolveContactText(undefined);
  const uid = useId();
  const nameErrorId = `${uid}-name-error`;
  const emailErrorId = `${uid}-email-error`;
  const reasonErrorId = `${uid}-reason-error`;
  const messageErrorId = `${uid}-message-error`;
  const resumeErrorId = `${uid}-resume-error`;
  const modalCtx = useModal();
  const careerRoles = modalCtx?.careerRoles || [];
  const roleOptions = buildAppliedRoleOptions(careerRoles);
  const allReasons = Array.isArray(reasons) ? (reasons.includes('Careers') ? reasons : [...reasons, 'Careers']) : ['Careers'];

  const [sent, setSent] = useState(false);
  const [sentReason, setSentReason] = useState('');
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [messageLength, setMessageLength] = useState(0);
  const [selectedReason, setSelectedReason] = useState('');
  const [selectedRole, setSelectedRole] = useState(() => roleOptions[0] || OTHER_ROLE_OPTION);
  const [customRole, setCustomRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Experienced');
  const [resumeFile, setResumeFile] = useState(null);
  const fileInputRef = useRef(null);

  const isCareerApplication = isCareerApplicationTopic(selectedReason);

  const validate = (values) => {
    const errors = {};
    const name = values.name?.trim();
    if (!name) errors.name = 'Name is required.';
    else if (!NAME_RE.test(name)) errors.name = 'Please enter a valid name without numbers or special characters.';
    if (!values.email?.trim()) errors.email = 'Email ID is required.';
    else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address.';
    if (!values.reason) errors.reason = 'Please select a reason.';
    if (!values.message?.trim()) errors.message = 'Description / message is required.';
    else if (values.message.length > MESSAGE_MAX_LENGTH) errors.message = `Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`;
    return errors;
  };

  const validateApplication = (values) => {
    const errors = {};
    const resolvedRole = selectedRole === OTHER_ROLE_OPTION ? customRole.trim() : selectedRole;
    if (!resolvedRole) errors.appliedRole = 'Please choose or enter the job role you are applying for.';
    if (experienceLevel === 'Experienced' && !values.organization?.trim()) {
      errors.organization = 'Please enter your current organization.';
    }
    const resumeErr = validateResumeFileMeta(resumeFile);
    if (resumeErr) errors.resume = resumeErr;
    return errors;
  };

  const handleBlur = (e) => {
    const fieldName = e.target.name;
    if (!fieldName) return;
    const values = Object.fromEntries(new FormData(e.currentTarget).entries());
    values.name = values.name?.trim() ?? '';
    const errors = validate(values);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (errors[fieldName]) next[fieldName] = errors[fieldName];
      else delete next[fieldName];
      return next;
    });
  };

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setResumeFile(null);
      return;
    }
    const err = validateResumeFileMeta(file);
    if (err) {
      setResumeFile(null);
      setFieldErrors((prev) => ({ ...prev, resume: err }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setResumeFile(file);
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.resume;
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    const values = Object.fromEntries(new FormData(e.target).entries());
    delete values.resume;
    values.name = values.name?.trim() ?? '';
    const errors = validate(values);
    if (isCareerApplicationTopic(values.reason)) Object.assign(errors, validateApplication(values));
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (isCareerApplicationTopic(values.reason)) {
      const resolvedRole = selectedRole === OTHER_ROLE_OPTION ? (customRole.trim() || 'Open Application') : selectedRole;
      values.appliedRole = resolvedRole;
      values.subject = resolvedRole === 'Open Application' ? 'Careers' : `Careers: ${resolvedRole}`;
      values.experienceLevel = experienceLevel;
      if (experienceLevel === 'Fresher' && !values.organization?.trim()) {
        values.organization = 'Fresher';
      }
      if (resumeFile) {
        try {
          values.resume = await readResumeAsPayload(resumeFile);
        } catch (fileErr) {
          setFieldErrors((prev) => ({ ...prev, resume: fileErr.message }));
          return;
        }
      }
    }

    setPending(true);
    try {
      const result = await submitForm('contact', { values, sourceUrl: '/contact' });
      trackContactPageSuccess(values.reason, result);
      setSentReason(values.reason);
      setSent(true);
    } catch (err) {
      const failure = describeSubmissionError(err, {
        name: ['name', 'Please enter a valid name without numbers or special characters.'],
        email: ['email', 'Enter a valid email address.'],
        resume: ['resume', 'Please upload a valid PDF, DOC, or DOCX resume (max 2.5 MB).'],
        message: ['message', `Please enter a description of up to ${MESSAGE_MAX_LENGTH} characters.`],
      }, { fallback: 'Something went wrong. Please try again.' });
      if (Object.keys(failure.fieldErrors).length) setFieldErrors((prev) => ({ ...prev, ...failure.fieldErrors }));
      setSubmitError(failure.message);
    } finally {
      setPending(false);
    }
  };

  if (sent) {
    const { heading, description } = resolveContactSuccessContent(sentReason);
    return (
      <div className="rounded-xl border border-vyoma-blue/15 bg-sky-tint/60 px-6 py-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-vyoma-blue/10 ring-4 ring-white shadow-sm">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-vyoma-blue)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <div className="mb-1.5 font-display text-[22px] font-semibold text-vyoma-blue-deep">{heading}</div>
        <p className="mx-auto max-w-[44ch] font-sans text-[15px] leading-relaxed text-charcoal/85">{description}</p>
      </div>
    );
  }

  const errorText = 'mt-1.5 font-sans text-caption font-medium text-red-600';

  return (
    <form onSubmit={handleSubmit} onBlur={handleBlur} noValidate>
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={label}>{t.nameLabel}</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            className={field}
            placeholder={t.namePlaceholder || undefined}
            aria-invalid={!!fieldErrors.name}
            aria-describedby={fieldErrors.name ? nameErrorId : undefined}
          />
          {fieldErrors.name && (
            <p id={nameErrorId} role="alert" className={errorText}>
              {fieldErrors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-email" className={label}>{t.emailLabel}</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            className={field}
            placeholder={t.emailPlaceholder || undefined}
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? emailErrorId : undefined}
          />
          {fieldErrors.email && (
            <p id={emailErrorId} role="alert" className={errorText}>
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>
      <div className="mb-4">
        <label htmlFor="contact-reason" className={label}>{t.reasonLabel}</label>
        <select
          id="contact-reason"
          name="reason"
          className={field}
          value={selectedReason}
          onChange={(e) => setSelectedReason(e.target.value)}
          aria-invalid={!!fieldErrors.reason}
          aria-describedby={fieldErrors.reason ? reasonErrorId : undefined}
        >
          <option value="" disabled>
            {t.reasonPlaceholder}
          </option>
          {allReasons.map((r) => (
            <option key={r} value={r}>
              {r === 'Careers' ? 'Careers / Job Application' : r}
            </option>
          ))}
        </select>
        {fieldErrors.reason && (
          <p id={reasonErrorId} role="alert" className={errorText}>
            {fieldErrors.reason}
          </p>
        )}
      </div>

      {isCareerApplication && (
        <div className="mb-4 space-y-4 rounded-xl border border-vyoma-blue/15 bg-sky-tint/40 p-4">
          <div>
            <label htmlFor="contact-applied-role" className={label}>Job / Position Applying For</label>
            <select
              id="contact-applied-role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className={field}
            >
              {roleOptions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
              <option value={OTHER_ROLE_OPTION}>{OTHER_ROLE_OPTION}</option>
            </select>
            {selectedRole === OTHER_ROLE_OPTION && (
              <input
                type="text"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="Specify job / role title"
                className={`${field} mt-2`}
              />
            )}
            {fieldErrors.appliedRole && (
              <p role="alert" className={errorText}>
                {fieldErrors.appliedRole}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className={label}>Experience Status</span>
              <div className="grid grid-cols-2 gap-2">
                {['Fresher', 'Experienced'].map((opt) => {
                  const active = experienceLevel === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setExperienceLevel(opt)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 font-sans text-sm font-semibold transition-colors ${
                        active
                          ? 'border-vyoma-blue bg-vyoma-blue text-white'
                          : 'border-vyoma-blue/20 bg-white text-charcoal hover:border-vyoma-blue/50'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="contact-org" className={label}>
                {experienceLevel === 'Fresher' ? 'Current Institution (Optional)' : 'Current Organization'}
              </label>
              <input
                id="contact-org"
                name="organization"
                type="text"
                className={field}
                placeholder={experienceLevel === 'Fresher' ? 'College / University or Fresher' : 'Company / Organization name'}
                aria-invalid={!!fieldErrors.organization}
              />
              {fieldErrors.organization && (
                <p role="alert" className={errorText}>
                  {fieldErrors.organization}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="contact-resume-upload" className={label}>Upload Resume (PDF, DOC, DOCX · Max 2.5 MB)</label>
            <input
              ref={fileInputRef}
              id="contact-resume-upload"
              name="resume"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleResumeChange}
              aria-invalid={!!fieldErrors.resume}
              aria-describedby={fieldErrors.resume ? resumeErrorId : undefined}
              className="w-full cursor-pointer font-sans text-sm text-charcoal file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-vyoma-blue file:px-3.5 file:py-2 file:font-sans file:text-xs file:font-semibold file:text-white hover:file:bg-vyoma-blue-deep"
            />
            {resumeFile && (
              <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-1.5 font-sans text-xs text-vyoma-blue-deep">
                <span className="truncate font-semibold">
                  {resumeFile.name} ({formatFileSize(resumeFile.size)})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setResumeFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="shrink-0 cursor-pointer font-semibold text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
            {fieldErrors.resume && (
              <p id={resumeErrorId} role="alert" className={errorText}>
                {fieldErrors.resume}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="mb-5">
        <label htmlFor="contact-message" className={label}>
          {isCareerApplication ? 'Description / Message' : t.messageLabel}
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          maxLength={MESSAGE_MAX_LENGTH}
          onChange={(e) => setMessageLength(e.target.value.length)}
          className={`${field} resize-y`}
          placeholder={isCareerApplication ? 'Share your skills, background, and why you want to join Vyoma...' : t.messagePlaceholder || undefined}
          aria-invalid={!!fieldErrors.message}
          aria-describedby={fieldErrors.message ? messageErrorId : undefined}
        />
        <p className="mt-1 font-sans text-xs text-charcoal/60">
          {messageLength} / {MESSAGE_MAX_LENGTH} characters
        </p>
        {fieldErrors.message && (
          <p id={messageErrorId} role="alert" className={errorText}>
            {fieldErrors.message}
          </p>
        )}
      </div>
      {submitError && (
        <p role="alert" className={errorText}>
          {submitError}
        </p>
      )}
      <Button type="submit" variant="solid" size="lg" className="w-full" disabled={pending}>
        {pending ? 'Submitting…' : isCareerApplication ? 'Submit Application' : t.submitLabel}
      </Button>
      {t.responseNote && <p className="mt-3.5 text-center font-sans text-caption text-charcoal/75">{t.responseNote}</p>}
    </form>
  );
}
