'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { DEPARTMENT_FORM_FILTERS } from '@/lib/adminAccess';
import { apiErrorMessage, buildQuery, saveBlob } from '@/lib/departmentFormat';
import { StateBlock } from '@/components/admin/ui/StateBlock';
import { Pagination } from '@/components/admin/ui/Pagination';
import { SubmissionList } from '@/components/admin/forms/SubmissionList';
import { HrRoleSummaryPanel } from '@/components/admin/forms/HrRoleSummaryPanel';
import { DepartmentFrame, useDepartmentParam } from '@/components/admin/departments/DepartmentFrame';

const LIMIT = 25;
const MAX_SEARCH = 100;
const fieldClass = 'mt-1 rounded-md border border-[var(--border-subtle)] bg-white px-2 py-1.5 font-sans text-sm';

function Enquiries() {
  const department = useDepartmentParam();
  const contract = DEPARTMENT_FORM_FILTERS[department] || { categories: [], formKeys: [] };
  const { apiFetch, apiFetchWithMeta, apiFetchBlob } = useAdminAuth();
  const [form, setForm] = useState({ filter: '', status: '', role: '', experience: '', hasResume: '', q: '' });
  const [applied, setApplied] = useState(form);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], total: 0 });
  const [roleSummary, setRoleSummary] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [kind, value] = applied.filter ? applied.filter.split(':') : [];
    const baseParams = {
      status: applied.status,
      q: applied.q.trim(),
      role: applied.role.trim(),
      experience: applied.experience,
      hasResume: applied.hasResume,
      ...(kind === 'category' ? { category: value } : {}),
      ...(kind === 'formKey' ? { formKey: value } : {}),
    };
    try {
      const { data, meta } = await apiFetchWithMeta(
        `/admin/forms${buildQuery({ page, limit: LIMIT, ...baseParams })}`
      );
      setResult({ items: data, total: meta?.total ?? data.length });
      if (department === 'hr') {
        apiFetch(`/admin/forms/roles-summary${buildQuery({ ...baseParams, role: '' })}`)
          .then(setRoleSummary)
          .catch(() => setRoleSummary(null));
      }
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [apiFetch, apiFetchWithMeta, applied, department, page]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSelectRole = (role) => {
    const next = { ...form, role };
    setForm(next);
    setPage(1);
    setApplied(next);
  };

  const handleExport = async () => {
    setExportNotice(null);
    setExporting(true);
    const [kind, value] = applied.filter ? applied.filter.split(':') : [];
    try {
      const file = await apiFetchBlob(
        `/admin/forms/export${buildQuery({
          status: applied.status,
          q: applied.q.trim(),
          role: applied.role.trim(),
          experience: applied.experience,
          hasResume: applied.hasResume,
          ...(kind === 'category' ? { category: value } : {}),
          ...(kind === 'formKey' ? { formKey: value } : {}),
        })}`
      );
      saveBlob(file);
      setExportNotice(`Downloaded ${file.filename}.`);
    } catch (err) {
      setExportNotice(apiErrorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {department === 'hr' && (
        <HrRoleSummaryPanel summary={roleSummary} activeRole={applied.role} onSelectRole={handleSelectRole} />
      )}

      <form
        role="search"
        aria-label="Filter submissions"
        className="flex flex-wrap items-end gap-3 rounded-md border border-[var(--border-subtle)] bg-white p-4 shadow-card"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setApplied(form);
        }}
      >
        <label className="flex flex-col font-sans text-xs font-semibold text-charcoal/80">
          Type
          <select value={form.filter} onChange={set('filter')} className={fieldClass}>
            <option value="">All in my department</option>
            {contract.categories.map((c) => (
              <option key={c.value} value={`category:${c.value}`}>
                {c.label}
              </option>
            ))}
            {contract.formKeys.map((f) => (
              <option key={f.value} value={`formKey:${f.value}`}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col font-sans text-xs font-semibold text-charcoal/80">
          Status
          <select value={form.status} onChange={set('status')} className={fieldClass}>
            <option value="">Any</option>
            <option value="new">New</option>
            <option value="handled">Handled</option>
          </select>
        </label>
        {department === 'hr' && (
          <>
            <label className="flex flex-col font-sans text-xs font-semibold text-charcoal/80">
              Role
              <input type="text" value={form.role} onChange={set('role')} placeholder="Role title" className={fieldClass} />
            </label>
            <label className="flex flex-col font-sans text-xs font-semibold text-charcoal/80">
              Experience
              <select value={form.experience} onChange={set('experience')} className={fieldClass}>
                <option value="">All</option>
                <option value="Fresher">Fresher</option>
                <option value="Experienced">Experienced</option>
              </select>
            </label>
            <label className="mb-1.5 flex cursor-pointer items-center gap-1.5 font-sans text-xs font-semibold text-charcoal/80">
              <input
                type="checkbox"
                checked={form.hasResume === 'true'}
                onChange={(e) => setForm((f) => ({ ...f, hasResume: e.target.checked ? 'true' : '' }))}
              />
              <span>With Resume</span>
            </label>
          </>
        )}
        <label className="flex flex-col font-sans text-xs font-semibold text-charcoal/80">
          Search name, email, subject or organisation
          <input type="search" value={form.q} onChange={set('q')} maxLength={MAX_SEARCH} className={`${fieldClass} w-56`} />
        </label>
        <button type="submit" className="cursor-pointer rounded-lg bg-vyoma-blue px-4 py-2 font-sans text-sm font-semibold text-white">
          Search
        </button>
        {department === 'hr' && (
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="cursor-pointer rounded-lg border border-vyoma-blue bg-white px-4 py-2 font-sans text-sm font-semibold text-vyoma-blue hover:bg-vyoma-blue hover:text-white disabled:opacity-50"
          >
            {exporting ? 'Exporting…' : 'Export CSV'}
          </button>
        )}
      </form>
      {exportNotice && <p className="font-sans text-xs text-vyoma-blue-deep">{exportNotice}</p>}
      {department === 'marketing' && (
        <p className="font-sans text-xs text-charcoal/75">Newsletter figures are sign-up form submissions, not a count of active subscribers.</p>
      )}
      <StateBlock loading={loading} error={error} empty={!result.items.length} emptyMessage="No submissions match.">
        <SubmissionList items={result.items} />
        <Pagination page={page} limit={LIMIT} total={result.total} onPageChange={setPage} />
      </StateBlock>
    </div>
  );
}

export default function DepartmentEnquiriesPage() {
  return (
    <DepartmentFrame title="Enquiries" description="Submissions within your department's scope. Filter by role, inspect uploaded resumes, export CSV, and reply directly." wide>
      <Enquiries />
    </DepartmentFrame>
  );
}
