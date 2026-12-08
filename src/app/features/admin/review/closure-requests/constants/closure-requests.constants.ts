/* ── Closure requests queue: value sets, configuration & copy ───────────── */

import {
  ClosureRequestStatuses,
  ClosureReviewActions,
  type ClosureRequestStatus,
  type ClosureReviewAction,
} from '@/app/shared/components/closure-review/models/closure-review.model';
import {
  FindingSeverities,
  type FindingSeverity,
} from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { RiskRatings, type RiskRating } from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan.constants';
import { RiskResidualLevels } from '@/app/features/audits/audit-plan/risk/constants/risk.constants';
import type { ResidualLevel } from '@/app/features/audits/audit-plan/risk/models/risk.model';

// Statuses, review actions and their labels are shared with the closure drawers' review mode.
export {
  ClosureRequestStatuses,
  ClosureReviewActions,
  type ClosureRequestStatus,
  type ClosureReviewAction,
} from '@/app/shared/components/closure-review/models/closure-review.model';
export { CLOSURE_REQUEST_STATUS_LABELS } from '@/app/shared/components/closure-review/constants/closure-review.constants';

/** What a closure request asks to close. */
export const ClosureRequestTypes = {
  Finding: 'finding',
  Followup: 'follow-up',
  Scope: 'scope',
  AuditPlan: 'audit-plan',
  Risk: 'risk',
} as const;
export type ClosureRequestType =typeof ClosureRequestTypes[keyof typeof ClosureRequestTypes];

/**
 * Options of the "Closure Request Type" filter: the request types, with scope
 * closures split into top-level scopes and sub-scopes.
 */
export const ClosureRequestFilterTypes = {
  Finding: ClosureRequestTypes.Finding,
  Followup: ClosureRequestTypes.Followup,
  Scope: ClosureRequestTypes.Scope,
  SubScope: 'sub-scope',
  AuditPlan: ClosureRequestTypes.AuditPlan,
  Risk: ClosureRequestTypes.Risk,
} as const;
export type ClosureRequestFilterType = typeof ClosureRequestFilterTypes[keyof typeof ClosureRequestFilterTypes];

/** Status a request moves to for each review decision. */
export const CLOSURE_REVIEW_RESULT_STATUS: Record<ClosureReviewAction, ClosureRequestStatus> = {
  [ClosureReviewActions.Approve]: ClosureRequestStatuses.Approved,
  [ClosureReviewActions.Reject]: ClosureRequestStatuses.Rejected,
};

export const ClosureRequestViewModes = {
  Grid: 'grid',
  List: 'list',
} as const;
export type ClosureRequestViewMode = typeof ClosureRequestViewModes[keyof typeof ClosureRequestViewModes];

export const ClosureRequestSortDirections = {
  Asc: 'asc',
  Desc: 'desc',
} as const;
export type ClosureRequestSortDirection = typeof ClosureRequestSortDirections[keyof typeof ClosureRequestSortDirections];

/** Columns the list view can sort by (keys of ClosureRequest). */
export type ClosureRequestSortColumn = 'id' | 'subjectTitle' | 'type' | 'severity' | 'status' | 'submittedBy' | 'submittedAt';

/* ── Severity mapping ─────────────────────────────────────────────────── */

/** Scope risk rating → queue severity (scopes have no Critical rating). */
export const SCOPE_RISK_SEVERITY: Record<string, FindingSeverity> = {
  low: FindingSeverities.Low,
  medium: FindingSeverities.Medium,
  high: FindingSeverities.High,
};

/** Audit plan risk (its highest-risk scope) → queue severity. */
export const PLAN_RISK_SEVERITY: Record<RiskRating, FindingSeverity> = {
  [RiskRatings.Low]: FindingSeverities.Low,
  [RiskRatings.Medium]: FindingSeverities.Medium,
  [RiskRatings.High]: FindingSeverities.High,
};

/** Risk residual level → queue severity (risks have no Critical level). */
export const RISK_LEVEL_SEVERITY: Record<ResidualLevel, FindingSeverity> = {
  [RiskResidualLevels.Low]: FindingSeverities.Low,
  [RiskResidualLevels.Medium]: FindingSeverities.Medium,
  [RiskResidualLevels.High]: FindingSeverities.High,
};

/* ── Configuration ────────────────────────────────────────────────────── */

export const CLOSURE_REQUEST_PAGE_SIZE = 8;
export const CLOSURE_REQUEST_ROWS_PER_PAGE_OPTIONS = [8, 12, 16, 24, 40];
export const CLOSURE_REQUEST_DEFAULT_SORT_COLUMN: ClosureRequestSortColumn = 'submittedAt';
export const CLOSURE_REQUEST_DEFAULT_SORT_DIR: ClosureRequestSortDirection = ClosureRequestSortDirections.Desc;

/** Closable scopes looked at when picking scopes for the scope seeds. */
export const SCOPE_SEED_SCAN_LIMIT = 80;

/** Closable audit plans looked at when picking plans for the audit plan seeds. */
export const AUDIT_PLAN_SEED_SCAN_LIMIT = 40;

/* ── Copy ─────────────────────────────────────────────────────────────── */

export const CLOSURE_REQUEST_TYPE_LABELS: Record<ClosureRequestType, string> = {
  [ClosureRequestTypes.Finding]: $localize`:@@admin.closureRequests.type.finding:Finding`,
  [ClosureRequestTypes.Followup]: $localize`:@@admin.closureRequests.type.followup:Follow-up`,
  [ClosureRequestTypes.Scope]: $localize`:@@admin.closureRequests.type.scope:Scope`,
  [ClosureRequestTypes.AuditPlan]: $localize`:@@admin.closureRequests.type.auditPlan:Audit Plan`,
  [ClosureRequestTypes.Risk]: $localize`:@@admin.closureRequests.type.risk:Risk`,
};

export const CLOSURE_REQUEST_FILTER_TYPE_LABELS: Record<ClosureRequestFilterType, string> = {
  [ClosureRequestFilterTypes.Finding]: $localize`:@@admin.closureRequests.filterType.findings:Findings`,
  [ClosureRequestFilterTypes.Followup]: $localize`:@@admin.closureRequests.filterType.followups:Follow-ups`,
  [ClosureRequestFilterTypes.Scope]: $localize`:@@admin.closureRequests.filterType.scopes:Scopes`,
  [ClosureRequestFilterTypes.SubScope]: $localize`:@@admin.closureRequests.filterType.subScopes:Sub-Scopes`,
  [ClosureRequestFilterTypes.AuditPlan]: $localize`:@@admin.closureRequests.filterType.auditPlans:Audit Plans`,
  [ClosureRequestFilterTypes.Risk]: $localize`:@@admin.closureRequests.filterType.risks:Risks`,
};

/** Label of the type dropdown in the filter panel. */
export const CLOSURE_REQUEST_TYPE_FILTER_LABEL = $localize`:@@admin.closureRequests.typeFilter:CLOSURE REQUEST TYPE`;

export const CLOSURE_REVIEW_TOAST = {
  ApprovedTitle: $localize`:@@admin.closureRequests.toast.approvedTitle:Closure Approved`,
  RejectedTitle: $localize`:@@admin.closureRequests.toast.rejectedTitle:Closure Rejected`,
  detail: (requestId: string, subjectId: string, status: string): string =>
    $localize`:@@admin.closureRequests.toast.detail:${requestId}:requestId: for ${subjectId}:subjectId: is now ${status}:status:.`,
} as const;
