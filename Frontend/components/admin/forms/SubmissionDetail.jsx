'use client';

import { useState } from 'react';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { apiErrorMessage, saveBlob } from '@/lib/departmentFormat';
import { formatFileSize } from '@/lib/careerApplicationForm.mjs';
import { ApplicantReplyPanel } from './ApplicantReplyModal';
import { ResumePreviewModal } from './ResumePreviewModal';

export function SubmissionDetail({ submission, onUpdate, onReload, saving }) {
  const { apiFetchBlob } = useAdminAuth();
  const [status, setStatus] = useState(submission.status);
  const [note, setNote] = useState('');
  const [resumeBusy, setResumeBusy] = useState(false);
  const [resumeError, setResumeError] = useState(null);
  const [resumePreview, setResumePreview] = useState(null);

  const values = submission.values || {};
  const resume = values.resume;
  const replyHistory = Array.isArray(submission.replyHistory) ? submission.replyHistory : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    const body = {};
    if (status !== submission.status) body.status = status;
    if (note.trim()) body.note = note.trim();
    if (Object.keys(body).length === 0) return;
    onUpdate(body).then(() => setNote(''));
  };

  const handleResume = async (inline) => {
    setResumeError(null);
    setResumeBusy(true);
    try {
      const file = await apiFetchBlob(`/admin/forms/${submission._id}/resume${inline ? '?inline=1' : ''}`);
      if (inline && file.blob.type === 'application/pdf') {
        setResumePreview({
          url: URL.createObjectURL(file.blob),
          blob: file.blob,
          filename: file.filename || resume?.filename || 'resume.pdf',
          applicantName: values.name || '',
        });
      } else {
        saveBlob(file);
      }
    } catch (err) {
      setResumeError(apiErrorMessage(err));
    } finally {
      setResumeBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-md border border-[var(--border-subtle)] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-sans text-lg font-bold text-vyoma-blue">{values.subject || submission.formKey}</h2>
          <span className="rounded-full bg-sky-tint px-2.5 py-0.5 font-sans text-xs font-semibold text-teal">
            Auto-reply thanks mail: {submission.autoReplySent ? 'Sent' : 'Logged / Not Sent'}
          </span>
        </div>
        <p className="mt-1 font-sans text-sm text-charcoal/60">
          Submitted {new Date(submission.submittedAt).toLocaleString()} · handled by {submission.handledBy || '—'}
        </p>
        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Object.entries(values)
            .filter(([key]) => key !== 'resume' && key !== '_hp' && key !== '_ts')
            .map(([key, val]) => (
              <div key={key} className={key === 'message' ? 'sm:col-span-2' : ''}>
                <dt className="font-sans text-xs font-bold uppercase text-charcoal/60">{key}</dt>
                <dd className="whitespace-pre-wrap font-sans text-sm text-charcoal">{String(val)}</dd>
              </div>
            ))}
        </dl>
      </div>

      {resume?.resumeId && (
        <div className="rounded-md border border-vyoma-blue/20 bg-sky-tint/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-sans text-sm font-bold text-vyoma-blue-deep">Uploaded Resume</h3>
              <p className="mt-0.5 font-sans text-xs text-charcoal/75">
                {resume.filename} ({formatFileSize(resume.sizeBytes)}) · {resume.mimeType}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {resume.mimeType === 'application/pdf' && (
                <button
                  type="button"
                  disabled={resumeBusy}
                  onClick={() => handleResume(true)}
                  className="cursor-pointer rounded-md border border-vyoma-blue bg-white px-3 py-1.5 font-sans text-xs font-semibold text-vyoma-blue hover:bg-vyoma-blue hover:text-white disabled:opacity-50"
                >
                  {resumeBusy ? 'Loading…' : 'Preview PDF'}
                </button>
              )}
              <button
                type="button"
                disabled={resumeBusy}
                onClick={() => handleResume(false)}
                className="cursor-pointer rounded-md bg-vyoma-blue px-3 py-1.5 font-sans text-xs font-semibold text-white hover:bg-vyoma-blue-deep disabled:opacity-50"
              >
                {resumeBusy ? 'Downloading…' : 'Download Resume'}
              </button>
            </div>
          </div>
          {resumeError && <p role="alert" className="mt-2 font-sans text-xs text-red-600">{resumeError}</p>}
        </div>
      )}

      <ApplicantReplyPanel submission={submission} onSent={() => onReload && onReload()} />
      <ResumePreviewModal preview={resumePreview} onClose={() => setResumePreview(null)} />

      {replyHistory.length > 0 && (
        <div className="rounded-md border border-[var(--border-subtle)] bg-white p-4">
          <h3 className="mb-2 font-sans text-sm font-bold text-charcoal">Sent Emails ({replyHistory.length})</h3>
          <div className="space-y-2.5">
            {replyHistory.map((item, idx) => (
              <div key={idx} className="rounded border border-[var(--border-subtle)] bg-sky-tint/30 p-3 font-sans text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-vyoma-blue-deep">
                  <span>{item.subject}</span>
                  <span className={item.sent ? 'text-green-700' : 'text-amber-700'}>
                    {item.sent ? 'Delivered' : item.reason || 'Logged'}
                  </span>
                </div>
                <div className="mt-0.5 text-charcoal/65">
                  By {item.sentBy} on {item.sentAt ? new Date(item.sentAt).toLocaleString() : '—'}
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-charcoal/90">{item.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-md border border-[var(--border-subtle)] bg-white p-4">
        <h3 className="mb-2 font-sans text-sm font-bold text-charcoal">Notes</h3>
        <pre className="whitespace-pre-wrap font-sans text-sm text-charcoal">{submission.notes || 'No notes yet.'}</pre>
      </div>

      <form onSubmit={handleSubmit} className="rounded-md border border-[var(--border-subtle)] bg-white p-4">
        <h3 className="mb-3 font-sans text-sm font-bold text-charcoal">Update Status / Internal Note</h3>
        <div className="mb-3">
          <label className="mb-1 block font-sans text-xs font-bold text-charcoal/60">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal"
          >
            <option value="new">New</option>
            <option value="handled">Handled</option>
          </select>
        </div>
        <div className="mb-3">
          <label className="mb-1 block font-sans text-xs font-bold text-charcoal/60">Add a note</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full box-border rounded-md border border-[var(--border-subtle)] px-2.5 py-2 font-sans text-sm text-charcoal"
            placeholder="Internal note — appended, existing notes are never overwritten."
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-md bg-vyoma-blue px-4 py-2 font-sans text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </form>
    </div>
  );
}
