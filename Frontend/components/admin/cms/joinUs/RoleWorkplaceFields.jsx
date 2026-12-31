'use client';

import { useId } from 'react';

import { CAREERS_TEXT_DEFAULTS, WORK_MODES, roleWorkplaceChoice, setRoleWorkplace } from '@/lib/joinUsPageText.mjs';
import { adminInputClass, adminLabelClass } from '@/components/admin/cms/fields/PageTextForm';

// Per-role work mode and location note, stored on the CAREER_ROLES item
// itself (HR-editable). "Use page default" removes the field so the role
// follows the Careers page text (today: "(On-site)" and the Bengaluru note).
export function RoleWorkplaceFields({ role, onChange, readOnly = false }) {
  const idPrefix = `role-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const choice = roleWorkplaceChoice(role);
  const modeId = `${idPrefix}-work-mode`;
  const noteModeId = `${idPrefix}-location-note-mode`;
  const noteId = `${idPrefix}-location-note`;
  return (
    <div className="grid grid-cols-1 gap-2 rounded-md border border-[var(--border-subtle)] bg-sky-mist/20 p-2.5 sm:grid-cols-2">
      <div>
        <label htmlFor={modeId} className={adminLabelClass}>
          Work mode
        </label>
        <select
          id={modeId}
          value={choice.workMode}
          disabled={readOnly}
          onChange={(e) => onChange(setRoleWorkplace(role, { workMode: e.target.value }))}
          className={adminInputClass}
        >
          <option value="__default">Use page default ({CAREERS_TEXT_DEFAULTS.defaultWorkModeLabel} unless changed)</option>
          {WORK_MODES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
          <option value="">No work mode label</option>
        </select>
      </div>
      <div>
        <label htmlFor={noteModeId} className={adminLabelClass}>
          Location note (role details)
        </label>
        <select
          id={noteModeId}
          value={choice.noteMode}
          disabled={readOnly}
          onChange={(e) => onChange(setRoleWorkplace(role, { noteMode: e.target.value }))}
          className={adminInputClass}
        >
          <option value="default">Use page default note</option>
          <option value="custom">Custom note for this role</option>
          <option value="none">No location note</option>
        </select>
      </div>
      {choice.noteMode === 'custom' && (
        <div className="sm:col-span-2">
          <label htmlFor={noteId} className={adminLabelClass}>
            Custom location note
          </label>
          <textarea
            id={noteId}
            rows={2}
            maxLength={300}
            value={role?.locationNote ?? ''}
            readOnly={readOnly}
            onChange={(e) => onChange(setRoleWorkplace(role, { locationNote: e.target.value }))}
            placeholder="e.g. This role is hybrid: three days a week at our Bengaluru campus."
            className={adminInputClass}
          />
        </div>
      )}
    </div>
  );
}
