'use client';

import { RepeatableList } from '@/components/admin/ui/RepeatableList';

const inputClass = 'w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal';

// PRESS_PUBLICATIONS: the "As Featured In" chips on /media/press. Stored as
// plain strings today; an { name, logo } object (which media/press/page.js
// also renders) is kept as an object and only its name is edited here, so
// no existing field is ever dropped.
const toRow = (pub) => (typeof pub === 'string' ? { name: pub, original: pub } : { name: pub?.name || pub?.title || '', original: pub });
const fromRow = (row) => (row.original && typeof row.original === 'object' ? { ...row.original, name: row.name } : row.name);

export function PressPublicationsForm({ value, onChange }) {
  return (
    <RepeatableList
      items={(value || []).map(toRow)}
      onChange={(rows) => onChange(rows.map(fromRow))}
      newItemTemplate={{ name: '' }}
      addLabel="publication"
      itemLabel={(row) => row.name || 'New publication'}
      deleteConfirmMessage={(row) => `Remove "${row?.name || 'this publication'}" from the As Featured In list?`}
      renderItem={(row, onRowChange) => (
        <input
          type="text"
          value={row.name}
          onChange={(e) => onRowChange({ ...row, name: e.target.value })}
          placeholder="Publication name (e.g. The Hindu)"
          aria-label="Publication name"
          className={inputClass}
        />
      )}
    />
  );
}
