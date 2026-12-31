'use client';

import { useState } from 'react';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { apiErrorMessage } from '@/lib/departmentFormat';

const TEMPLATES = [
  {
    label: 'Interview Invitation',
    subject: (role) => `Interview Invitation${role ? ` – ${role}` : ''} | Vyoma`,
    body: (name, role) =>
      `Namaste ${name || 'Candidate'},\n\nThank you for applying${role ? ` for the ${role} position` : ''} at Vyoma Linguistic Labs Foundation. After reviewing your profile, we would love to schedule an introductory discussion with you.\n\nPlease reply with your preferred time slots over the next 2–3 working days.\n\nWarm regards,\nHR Team, Vyoma`,
  },
  {
    label: 'Shortlisted Update',
    subject: (role) => `Application Update${role ? ` – ${role}` : ''} | Vyoma`,
    body: (name, role) =>
      `Namaste ${name || 'Candidate'},\n\nThank you for your interest in Vyoma${role ? ` (${role})` : ''}. Your application has been shortlisted for further evaluation, and our team will reach out shortly with next steps.\n\nWarm regards,\nHR Team, Vyoma`,
  },
  {
    label: 'Thank You / Follow-up',
    subject: (role) => `Thank you for your application${role ? ` – ${role}` : ''} | Vyoma`,
    body: (name, role) =>
      `Namaste ${name || 'Candidate'},\n\nThank you for taking the time to apply${role ? ` for ${role}` : ''} at Vyoma Linguistic Labs Foundation. We appreciate your interest in our Sanskrit mission and will keep your profile in mind.\n\nWarm regards,\nHR Team, Vyoma`,
  },
];

export function ApplicantReplyPanel({ submission, onSent, compact = false }) {
  const { apiFetch } = useAdminAuth();
  const recipientEmail = submission?.values?.email || '';
  const recipientName = submission?.values?.name || '';
  const roleLabel = submission?.values?.appliedRole || submission?.values?.subject || submission?.values?.reason || '';

  const [subject, setSubject] = useState(() => `Regarding your application${roleLabel ? ` (${roleLabel})` : ''} – Vyoma`);
  const [message, setMessage] = useState(() =>
    `Namaste ${recipientName || 'Applicant'},\n\nThank you for writing to Vyoma Linguistic Labs Foundation.\n\nWarm regards,\nHR Team`
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const handleSend = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSending(true);
    try {
      const res = await apiFetch(`/admin/forms/${submission._id}/reply`, {
        method: 'POST',
        body: { subject: subject.trim(), message: message.trim(), markHandled: true },
      });
      setNotice(
        res?.sent
          ? `Email sent to ${recipientEmail}.`
          : `Reply logged for ${recipientEmail} (SMTP/mail provider is not configured on this server).`
      );
      if (onSent) onSent(res?.submission);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (!recipientEmail) {
    return <p className="font-sans text-xs text-charcoal/60">No applicant email address available on this submission.</p>;
  }

  return (
    <form onSubmit={handleSend} className={compact ? 'flex flex-col gap-3' : 'rounded-md border border-[var(--border-subtle)] bg-white p-4'}>
      {!compact && <h3 className="mb-1 font-sans text-sm font-bold text-vyoma-blue-deep">Send Individual Email to Person</h3>}
      <p className="font-sans text-xs text-charcoal/70">
        To: <span className="font-semibold text-charcoal">{recipientName ? `${recipientName} <${recipientEmail}>` : recipientEmail}</span>
      </p>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {TEMPLATES.map((tpl) => (
          <button
            key={tpl.label}
            type="button"
            onClick={() => {
              setSubject(tpl.subject(roleLabel));
              setMessage(tpl.body(recipientName, roleLabel));
            }}
            className="cursor-pointer rounded-full border border-vyoma-blue/25 bg-sky-tint/50 px-2.5 py-1 font-sans text-[11px] font-semibold text-vyoma-blue hover:bg-vyoma-blue hover:text-white"
          >
            Use: {tpl.label}
          </button>
        ))}
      </div>

      <div className="mt-2">
        <label className="mb-1 block font-sans text-xs font-bold text-charcoal/70">Subject</label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          maxLength={200}
          required
          className="w-full box-border rounded-md border border-[var(--border-subtle)] px-3 py-1.5 font-sans text-sm text-charcoal"
        />
      </div>

      <div className="mt-2">
        <label className="mb-1 block font-sans text-xs font-bold text-charcoal/70">Message</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={compact ? 5 : 6}
          maxLength={5000}
          required
          className="w-full box-border rounded-md border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm text-charcoal"
        />
      </div>

      {error && <p role="alert" className="mt-2 font-sans text-xs font-medium text-red-600">{error}</p>}
      {notice && <p role="status" className="mt-2 font-sans text-xs font-medium text-green-700">{notice}</p>}

      <div className="mt-3">
        <button
          type="submit"
          disabled={sending}
          className="cursor-pointer rounded-md bg-vyoma-blue px-4 py-2 font-sans text-sm font-semibold text-white hover:bg-vyoma-blue-deep disabled:opacity-60"
        >
          {sending ? 'Sending Email…' : 'Send Email'}
        </button>
      </div>
    </form>
  );
}

export function ApplicantReplyModal({ submission, onClose, onSent }) {
  if (!submission) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Send email to applicant">
      <div className="w-full max-w-[540px] rounded-xl bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
          <h3 className="font-sans text-base font-bold text-vyoma-blue-deep">Send Individual Email</h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded px-2 py-1 font-sans text-sm font-bold text-charcoal/70 hover:bg-sky-mist hover:text-charcoal"
          >
            ✕
          </button>
        </div>
        <ApplicantReplyPanel submission={submission} onSent={onSent} compact />
      </div>
    </div>
  );
}
