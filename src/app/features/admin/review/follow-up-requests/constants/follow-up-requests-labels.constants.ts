/* ── Icons for follow-up request values (non-translated mappings) ─────────── */

import { FollowupRequestTypes, type FollowupRequestType } from './follow-up-requests.constants';

/** Type icon on the cards / rows. */
export const FOLLOWUP_REQUEST_TYPE_ICONS: Record<FollowupRequestType, string> = {
  [FollowupRequestTypes.New]: 'pi-plus-circle',
  [FollowupRequestTypes.Update]: 'pi-pencil',
};

/** Sort indicator on the list-view column headers. */
export const FOLLOWUP_REQUEST_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;
