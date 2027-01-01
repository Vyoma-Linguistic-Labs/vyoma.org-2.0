'use client';

import { RepeatableList } from '@/components/admin/ui/RepeatableList';
import { adminInputClass } from '@/components/admin/cms/fields/PageTextForm';
import { RoleWorkplaceFields } from './RoleWorkplaceFields';

// Careers: Roles (CAREER_ROLES, HR direct-owned). Same fields as before plus
// the per-role work mode and location note. A new role has neither field, so
// it follows the page defaults exactly like existing roles.
const TEXT_FIELDS = [
  { key: 'title', label: 'Role title' },
  { key: 'dept', label: 'Department' },
  { key: 'type', label: 'Employment type' },
  { key: 'loc', label: 'Location' },
];

export function CareerRolesForm({ value, onChange }) {
  return (
    <RepeatableList
      items={value}
      onChange={onChange}
      newItemTemplate={{ title: '', dept: '', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true }}
      itemLabel={(item) => item.title || 'New item'}
      renderItem={(item, onItemChange) => (
        <div className="space-y-2">
          {TEXT_FIELDS.map((f) => (
            <input
              key={f.key}
              type="text"
              value={item[f.key] || ''}
              onChange={(e) => onItemChange({ ...item, [f.key]: e.target.value })}
              placeholder={f.label}
              aria-label={f.label}
              className={adminInputClass}
            />
          ))}
          <RoleWorkplaceFields role={item} onChange={onItemChange} />
          <textarea
            value={item.desc || ''}
            onChange={(e) => onItemChange({ ...item, desc: e.target.value })}
            placeholder="Description (optional)"
            aria-label="Description (optional)"
            rows={2}
            className={adminInputClass}
          />
          <input
            type="text"
            value={item.applyUrl || ''}
            onChange={(e) => onItemChange({ ...item, applyUrl: e.target.value })}
            placeholder="https://… — leave blank to use the contact fallback"
            aria-label="Apply URL (optional)"
            className={adminInputClass}
          />
        </div>
      )}
    />
  );
}
