/* ── Value sets ───────────────────────────────────────────────────────────
 * The plan's own approval / plan-status values are owned by the audit-plan
 * module (audit-plan/audit-plan/constants) — referenced from there, not retyped here.
 */

import { AuditPlanApprovalStatuses } from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan.constants';

/** Queue status of a plan request — same values as the plan's approval status. */
export const PlanRequestStatuses = AuditPlanApprovalStatuses;

/** Grid / list toggle on the queue. */
export const PlanRequestViewModes = {
  Grid: 'grid',
  List: 'list',
} as const;
export type PlanRequestViewMode = typeof PlanRequestViewModes[keyof typeof PlanRequestViewModes];

export const PlanRequestSortDirections = {
  Asc: 'asc',
  Desc: 'desc',
} as const;
export type PlanRequestSortDirection = typeof PlanRequestSortDirections[keyof typeof PlanRequestSortDirections];

/** Sortable list-view columns (PlanRequest field names). */
export const PlanRequestSortColumns = {
  Id: 'id',
  Name: 'name',
  PlanStatus: 'planStatus',
  Year: 'year',
  Status: 'status',
  CreatedBy: 'createdBy',
  StartDate: 'startDate',
} as const;
export type PlanRequestSortColumn = typeof PlanRequestSortColumns[keyof typeof PlanRequestSortColumns];

/* ── Configuration ────────────────────────────────────────────────────── */

export const PLAN_REQUEST_PAGE_SIZE = 8;
export const PLAN_REQUEST_ROWS_PER_PAGE_OPTIONS = [8, 12, 16, 24, 40, 56];
export const PLAN_REQUEST_DEFAULT_SORT_COLUMN: PlanRequestSortColumn = PlanRequestSortColumns.Id;

/** Placeholder for a missing value (no creator, no dates, …). */
export const PLAN_REQUEST_EMPTY_VALUE = '—';

/** Width the view / review drawer opens at (same as the Audit Plan list's view drawer). */
export const PLAN_REQUEST_DRAWER = {
  Width: '720px',
  StyleClass: 'rounded-tl-[35px] rounded-bl-[35px]',
} as const;
