// Pure data-mapping helper for KpiDashboard, kept free of JSX so it can be
// unit-tested directly with the Node test runner.
//
// Every figure comes from the page's own INPUT/IMPACT metric lists (the
// single source of truth), resolved through lib/impactOverview.mjs: by the
// stable metric reference saved in the Impact Overview admin tab, or -- while
// that tab has never been saved -- by the default metric label, matched
// case-, space- and dash-insensitively. Formatted values such as "133+" and
// "22.3M+" are read as numbers for bar heights and the percentage, while the
// text shown is exactly what the editor entered. A figure that cannot be
// resolved is left out of the widget instead of being shown as 0.
import { resolveImpactOverview } from '../../../lib/impactOverview.mjs';

export function getDashboardMetrics(input, impact, overview) {
  return resolveImpactOverview({ INPUT: input, IMPACT: impact, IMPACT_OVERVIEW: overview });
}
