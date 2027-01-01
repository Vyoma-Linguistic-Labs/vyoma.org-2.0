'use client';

import { useId, useRef, useState } from 'react';
import { useEffect } from 'react';
import { Button } from '@/components/common/Button';
import { submitForm } from '@/services/formService';
import { describeSubmissionError } from '@/lib/formSubmissionErrors.mjs';
import { resolveContactSuccessContent } from './contactSuccessContent.mjs';
import { trackContactModalSuccess } from '@/components/analytics/formTracking.mjs';
import { useModal } from '@/components/layout/ModalProvider';
import {
  buildAppliedRoleOptions,
  extractRoleFromSubject,
  formatFileSize,
  isCareerApplicationTopic,
  readResumeAsPayload,
  validateResumeFileMeta,
} from '@/lib/careerApplicationForm.mjs';

const field =
  'w-full font-sans text-base px-3.5 py-2.5 rounded-sm border border-[var(--border-subtle)] text-charcoal box-border bg-white';
const label = 'font-sans text-sm font-semibold text-charcoal mb-1.5 block';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Unicode letters (any language/script) plus spaces, apostrophes (straight
// or curly), and hyphens — must start with a letter. Deliberately excludes
// digits and other punctuation.
const NAME_RE = /^\p{L}[\p{L}\s'’-]*$/u;
const MESSAGE_MAX_LENGTH = 2000;
const OTHER_ROLE_OPTION = 'Other / Open Application';

// `showRoleBanner`/`roleLabel`: optional, default-off context for a
// specific CMS-driven role (e.g. an Internship vacancy) -- passed
// explicitly by the caller (see InternshipApplyButton.jsx/ModalProvider.jsx),
// never derived by parsing `subject` itself, so there's no fragile
// string-prefix logic to keep in sync with however `subject` happens to be
// built. Every other caller omits both, so this renders nothing extra and
// changes nothing about their existing appearance or behavior.
export function ContactForm({ subject = 'General inquiry', showRoleBanner = false, roleLabel = '' }) {
  const uid = useId();
  const nameErrorId = `${uid}-name-error`;
  const emailErrorId = `${uid}-email-error`;
  const messageErrorId = `${uid}-message-error`;
  const resumeErrorId = `${uid}-resume-error`;
  const modalCtx = useModal();
  const careerRoles = modalCtx?.careerRoles || [];
  const isApplication = isCareerApplicationTopic(subject);
  const preselectedRole = extractRoleFromSubject(subject) || roleLabel || '';
  const roleOptions = buildAppliedRoleOptions(careerRoles, preselectedRole);

  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [messageLength, setMessageLength] = useState(0);
  const [selectedRole, setSelectedRole] = useState(() => preselectedRole || roleOptions[0] || OTHER_ROLE_OPTION);
  const [customRole, setCustomRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Experienced');
  const [resumeFile, setResumeFile] = useState(null);
  const mountedAtRef = useRef(Date.now());
  const fileInputRef = useRef(null);

  useEffect(() => {
    const nextPre = extractRoleFromSubject(subject) || roleLabel || '';
    const nextOpts = buildAppliedRoleOptions(careerRoles, nextPre);
    setSelectedRole(nextPre || nextOpts[0] || OTHER_ROLE_OPTION);
    setCustomRole('');
    setResumeFile(null);
    setFieldErrors({});
    setSubmitError(null);
    setSubmitted(false);
    setMessageLength(0);
  }, [subject, roleLabel, careerRoles]);

  const validate = (values) => {
    const errors = {};
    const name = values.name?.trim();
    if (!name) errors.name = 'Full name is required.';
    else if (!NAME_RE.test(name)) errors.name = 'Please enter a valid name without numbers or special characters.';
    if (!values.email?.trim()) errors.email = 'Email ID is required.';
    else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address.';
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
    if (isApplication) Object.assign(errors, validateApplication(values));
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (isApplication) {
      const resolvedRole = selectedRole === OTHER_ROLE_OPTION ? (customRole.trim() || 'Open Application') : selectedRole;
      values.appliedRole = resolvedRole;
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
      const result = await submitForm('contact', { values: { ...values, subject } });
      trackContactModalSuccess(subject, result);
      setSubmitted(true);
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

  if (submitted) {
    const { heading, description } = resolveContactSuccessContent(subject);
    return (
      <div className="px-3 py-5 text-center">
        <div className="mx-auto mb-4 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-vyoma-blue/10">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-vyoma-blue)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <div className="mb-1.5 font-sans text-[19px] font-bold text-vyoma-blue">{heading}</div>
        <p className="font-sans text-[15px] text-charcoal">{description}</p>
      </div>
    );
  }

  const errorText = 'mt-1 font-sans text-caption text-red-600';

  return (
    <form onSubmit={handleSubmit} onBlur={handleBlur} noValidate className="flex flex-col gap-3.5">
      {showRoleBanner && (
        <div className="rounded-md bg-sky-mist px-3.5 py-2.5 font-sans text-sm text-charcoal">
          <span className="font-bold text-vyoma-blue">Applying for:</span> {roleLabel}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="modal-contact-name" className={label}>Name</label>
          <input
            id="modal-contact-name"
            name="name"
            className={field}
            placeholder="Your full name"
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
          <label htmlFor="modal-contact-email" className={label}>Email ID</label>
          <input
            id="modal-contact-email"
            name="email"
            type="email"
            className={field}
            placeholder="you@example.com"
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

      {isApplication ? (
        <>
          <div>
            <label htmlFor="modal-applied-role" className={label}>Job / Position Applying For</label>
            <select
              id="modal-applied-role"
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

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                      className={`cursor-pointer rounded-sm border px-3 py-2 font-sans text-sm font-semibold transition-colors ${
                        active
                          ? 'border-vyoma-blue bg-vyoma-blue text-white'
                          : 'border-[var(--border-subtle)] bg-sky-tint/40 text-charcoal hover:border-vyoma-blue/50'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="modal-contact-org" className={label}>
                {experienceLevel === 'Fresher' ? 'Current Institution / Organization (Optional)' : 'Current Organization'}
              </label>
              <input
                id="modal-contact-org"
                name="organization"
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
        </>
      ) : (
        <div>
          <label htmlFor="modal-contact-org" className={label}>Organization</label>
          <input id="modal-contact-org" name="organization" className={field} placeholder="Company / Foundation name" />
        </div>
      )}

      <div>
        <label htmlFor="modal-contact-message" className={label}>
          {isApplication ? 'Description / Message' : 'Message'}
        </label>
        <textarea
          id="modal-contact-message"
          name="message"
          rows={isApplication ? 3 : 4}
          maxLength={MESSAGE_MAX_LENGTH}
          onChange={(e) => setMessageLength(e.target.value.length)}
          className={`${field} min-h-[84px] resize-y`}
          placeholder={isApplication ? 'Tell us about your background, skills, and interest in this role...' : `Tell us about your ${subject.toLowerCase()}...`}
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

      {isApplication && (
        <div>
          <label htmlFor="modal-resume-upload" className={label}>Upload Resume (PDF, DOC, DOCX · Max 2.5 MB)</label>
          <div className="rounded-md border border-dashed border-vyoma-blue/35 bg-sky-tint/45 px-3.5 py-3">
            <input
              ref={fileInputRef}
              id="modal-resume-upload"
              name="resume"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleResumeChange}
              aria-invalid={!!fieldErrors.resume}
              aria-describedby={fieldErrors.resume ? resumeErrorId : undefined}
              className="w-full cursor-pointer font-sans text-sm text-charcoal file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-vyoma-blue file:px-3 file:py-1.5 file:font-sans file:text-xs file:font-semibold file:text-white hover:file:bg-vyoma-blue-deep"
            />
            {resumeFile && (
              <div className="mt-2 flex items-center justify-between gap-2 rounded bg-white px-2.5 py-1.5 font-sans text-xs text-vyoma-blue-deep">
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
          </div>
          {fieldErrors.resume && (
            <p id={resumeErrorId} role="alert" className={errorText}>
              {fieldErrors.resume}
            </p>
          )}
        </div>
      )}

      {submitError && (
        <p role="alert" className={errorText}>
          {submitError}
        </p>
      )}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={`${uid}-hp`}>Website</label>
        <input id={`${uid}-hp`} name="_hp" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        <input name="_ts" type="hidden" defaultValue={mountedAtRef.current} />
      </div>
      {isApplication ? (
        <Button type="submit" variant="solid" className="w-full" disabled={pending}>
          {pending ? 'Submitting…' : 'Submit Application'}
        </Button>
      ) : (
        <Button type="submit" variant="solid" className="w-full" disabled={pending}>
          {pending ? 'Sending…' : 'Send message'}
        </Button>
      )}
    </form>
  );
}
