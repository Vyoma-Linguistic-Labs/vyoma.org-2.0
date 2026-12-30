'use client';

import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { ContentEditorShell } from '@/components/admin/cms/ContentEditorShell';
import { SeoForm } from '@/components/admin/cms/SeoForm';
import { SimpleRepeatableForm } from '@/components/admin/ui/SimpleRepeatableForm';
import { ImpactOverviewForm } from '@/components/admin/cms/impact/ImpactOverviewForm';
import { SectionSubtitleField } from '@/components/admin/cms/impact/SectionSubtitleField';
import { validateImpactOverview } from '@/lib/impactOverview.mjs';
import { validateSectionSubtitles } from '@/lib/impactSectionSubtitles.mjs';

const TYPE = 'pages/impact';

const FIELDS = [
  { key: 'value', type: 'text', label: 'Value (e.g. 124,193)' },
  { key: 'label', type: 'text', label: 'Label' },
];

function MetricsForm({ value, onChange }) {
  return (
    <SimpleRepeatableForm
      value={value}
      onChange={onChange}
      labelKey="label"
      newItemTemplate={{ value: '', label: '', active: true }}
      fields={FIELDS}
    />
  );
}

// A metric list tab with its optional section subtitle above the metrics.
const metricsWithSubtitle = (section) =>
  function MetricsWithSubtitleForm({ value, onChange, data, onSectionChange }) {
    return (
      <>
        <SectionSubtitleField section={section} data={data} onSectionChange={onSectionChange} />
        <MetricsForm value={value} onChange={onChange} />
      </>
    );
  };

const ReachAtScaleForm = metricsWithSubtitle('IMPACT');
const WhatWeInvestForm = metricsWithSubtitle('INPUT');
const WhatWeBuiltForm = metricsWithSubtitle('OUTPUT');

const validateImpactPage = (data, baseline) => validateSectionSubtitles(data) || validateImpactOverview(data, baseline);

const SECTIONS = [
  {
    key: 'IMPACT_OVERVIEW',
    label: 'Impact Overview',
    description: 'Everything in "The people & work behind Vyoma": heading, labels, figures, target and progress.',
    publicPath: '/impact',
    Form: ImpactOverviewForm,
  },
  { key: 'IMPACT', label: 'Reach at scale', description: 'Section subtitle and the top-line impact metrics.', publicPath: '/impact', Form: ReachAtScaleForm },
  { key: 'INPUT', label: 'What we invest', description: 'Section subtitle and input metrics.', publicPath: '/impact', Form: WhatWeInvestForm },
  { key: 'OUTPUT', label: "What we've built", description: 'Section subtitle and output metrics.', publicPath: '/impact', Form: WhatWeBuiltForm },
  { key: 'SEO', label: 'SEO', description: 'Title, meta description, canonical, social image.', publicPath: '/impact', Form: SeoForm },
];

function ImpactCmsContent() {
  return <ContentEditorShell pageLabel="Impact" type={TYPE} sections={SECTIONS} validate={validateImpactPage} />;
}

export default function ImpactCmsPage() {
  return (
    <RequireAdminAuth>
      <ImpactCmsContent />
    </RequireAdminAuth>
  );
}
