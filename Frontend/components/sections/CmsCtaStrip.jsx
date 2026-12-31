import { CtaStrip } from '@/components/sections/CtaStrip';
import { DonateCta, ContactCta } from '@/components/sections/CtaButtons';
import { Button } from '@/components/common/Button';
import { resolveCtaStrip } from '@/lib/ctaStrips.mjs';

// Renders one CMS-managed call-to-action strip (lib/ctaStrips.mjs). Button
// actions and contact subjects come from code; labels and text from the CMS.
// `volunteerApplyUrl` is only used by the Join Us volunteer strip.
export function CmsCtaStrip({ strips, type, stripId, volunteerApplyUrl }) {
  const strip = resolveCtaStrip(strips, type, stripId);
  if (!strip) return null;
  return (
    <CtaStrip badge={strip.badge || undefined} heading={strip.heading} subtext={strip.subtext || undefined}>
      {strip.actions.map((a) => {
        if (a.kind === 'donate') return <DonateCta key={a.id}>{a.label}</DonateCta>;
        if (a.kind === 'volunteerApply' && volunteerApplyUrl) {
          return (
            <Button key={a.id} variant="outline-inverse" size="lg" href={volunteerApplyUrl} target="_blank" rel="noopener noreferrer">
              {a.label} ↗
            </Button>
          );
        }
        return (
          <ContactCta key={a.id} subject={a.subject}>
            {a.label}
          </ContactCta>
        );
      })}
    </CtaStrip>
  );
}
