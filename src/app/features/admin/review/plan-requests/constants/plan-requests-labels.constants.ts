/* ── Icons & translated labels for plan request values ───────────────── */

import type { PlanRequestStatus } from '../models/plan-request.model';
import { PlanRequestStatuses } from './plan-requests.constants';

/** Sort indicator on the list-view column headers. */
export const PLAN_REQUEST_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

/** Card icon per queue status. */
export const PLAN_REQUEST_STATUS_ICONS: Record<PlanRequestStatus, string> = {
  [PlanRequestStatuses.PendingReview]: 'pi-hourglass',
  [PlanRequestStatuses.Approved]: 'pi-check-circle',
  [PlanRequestStatuses.Rejected]: 'pi-times-circle',
};

/* ── Translated display labels ───────────────────────────────────────── */

export const PLAN_REQUEST_STATUS_LABELS: Record<PlanRequestStatus, string> = {
  [PlanRequestStatuses.PendingReview]: $localize`:@@common.pendingReview:Pending Review`,
  [PlanRequestStatuses.Approved]: $localize`:@@common.approved:Approved`,
  [PlanRequestStatuses.Rejected]: $localize`:@@common.rejected:Rejected`,
};

export const PLAN_REQUEST_FILTER_LABELS = {
  PlanStatus: $localize`:@@admin.planRequests.planStatusFilter:PLAN STATUS`,
  CreatedBy: $localize`:@@admin.planRequests.createdByFilter:CREATED BY`,
} as const;

export const PLAN_REQUEST_ORG_LABELS = {
  DivisionLevel: $localize`:@@audit.auditPlan.divisionLevel:Division-level`,
} as const;
