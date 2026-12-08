/* ── Icons for closure request values (non-translated mappings) ─────────── */

import { ClosureRequestTypes, type ClosureRequestType } from './closure-requests.constants';

/** Type icon on the cards / rows. */
export const CLOSURE_REQUEST_TYPE_ICONS: Record<ClosureRequestType, string> = {
  [ClosureRequestTypes.Finding]: 'pi-flag',
  [ClosureRequestTypes.Followup]: 'pi-calendar-clock',
  [ClosureRequestTypes.Scope]: 'pi-sitemap',
  [ClosureRequestTypes.AuditPlan]: 'pi-calendar',
  [ClosureRequestTypes.Risk]: 'pi-shield',
};

/** Sort indicator on the list-view column headers. */
export const CLOSURE_REQUEST_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;
