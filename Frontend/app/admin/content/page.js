'use client';

import { useEffect, useState } from 'react';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { ContentTypeList } from '@/components/admin/content/ContentTypeList';
import { legacyEditorTypes } from '@/lib/legacyContentTypes';

function ContentListContent() {
  const { apiFetch } = useAdminAuth();
  const [state, setState] = useState({ loading: true, error: null, types: [] });

  useEffect(() => {
    let cancelled = false;
    apiFetch('/admin/content/types')
      .then((types) => {
        // Every type with its own structured editor (Website Content -> ...)
        // and the read-only legacy 'media' twin are hidden here, so there's
        // exactly one place to edit each (see lib/legacyContentTypes.js).
        if (!cancelled) setState({ loading: false, error: null, types: legacyEditorTypes(types) });
      })
      .catch((err) => {
        if (!cancelled) setState({ loading: false, error: err.message, types: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [apiFetch]);

  return (
    <div className="mx-auto mt-10 max-w-lg px-4">
      <h1 className="mb-1 font-sans text-h2 font-bold text-vyoma-blue">Content</h1>
      <p className="mb-4 font-sans text-xs text-charcoal/60">
        Home, About, Our Work, Impact, Credibility, and Join Us now have their own structured editors under Website
        Content. This list is the fallback for everything else.
      </p>
      {state.loading && <p className="font-sans text-sm text-charcoal/60">Loading…</p>}
      {state.error && <p className="font-sans text-sm text-red-600">{state.error}</p>}
      {!state.loading && !state.error && <ContentTypeList types={state.types} />}
    </div>
  );
}

export default function AdminContentPage() {
  return (
    <RequireAdminAuth>
      <ContentListContent />
    </RequireAdminAuth>
  );
}
