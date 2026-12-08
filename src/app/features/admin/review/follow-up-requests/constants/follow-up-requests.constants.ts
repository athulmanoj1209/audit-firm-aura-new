/* ── Follow-up requests queue: value sets, configuration & copy ───────────── */

/** Values match the review-queue status chips (status--pending_review / approved / rejected). */
export const FollowupRequestStatuses = {
  PendingReview: 'pending_review',
  Approved: 'approved',
  Rejected: 'rejected',
} as const;
export type FollowupRequestStatus = typeof FollowupRequestStatuses[keyof typeof FollowupRequestStatuses];

/** What a follow-up request asks for: a new follow-up, or a change to an existing one. */
export const FollowupRequestTypes = {
  New: 'new',
  Update: 'update',
} as const;
export type FollowupRequestType = typeof FollowupRequestTypes[keyof typeof FollowupRequestTypes];

export const FollowupReviewActions = {
  Approve: 'approve',
  Reject: 'reject',
} as const;
export type FollowupReviewAction = typeof FollowupReviewActions[keyof typeof FollowupReviewActions];

/** Status a request moves to for each review decision. */
export const FOLLOWUP_REVIEW_RESULT_STATUS: Record<FollowupReviewAction, FollowupRequestStatus> = {
  [FollowupReviewActions.Approve]: FollowupRequestStatuses.Approved,
  [FollowupReviewActions.Reject]: FollowupRequestStatuses.Rejected,
};

export const FollowupRequestViewModes = {
  Grid: 'grid',
  List: 'list',
} as const;
export type FollowupRequestViewMode = typeof FollowupRequestViewModes[keyof typeof FollowupRequestViewModes];

export const FollowupRequestSortDirections = {
  Asc: 'asc',
  Desc: 'desc',
} as const;
export type FollowupRequestSortDirection = typeof FollowupRequestSortDirections[keyof typeof FollowupRequestSortDirections];

/** Columns the list view can sort by (keys of FollowupRequest). */
export type FollowupRequestSortColumn = 'id' | 'title' | 'type' | 'severity' | 'endDate' | 'submittedBy' | 'submittedAt';

/* ── Configuration ────────────────────────────────────────────────────── */

export const FOLLOWUP_REQUEST_PAGE_SIZE = 8;
export const FOLLOWUP_REQUEST_ROWS_PER_PAGE_OPTIONS = [8, 12, 16, 24, 40];
export const FOLLOWUP_REQUEST_DEFAULT_SORT_COLUMN: FollowupRequestSortColumn = 'submittedAt';
export const FOLLOWUP_REQUEST_DEFAULT_SORT_DIR: FollowupRequestSortDirection = FollowupRequestSortDirections.Desc;
export const FOLLOWUP_REQUEST_DRAWER_WIDTH = '720px';

/* ── Copy ─────────────────────────────────────────────────────────────── */

export const FOLLOWUP_REQUEST_STATUS_LABELS: Record<FollowupRequestStatus, string> = {
  [FollowupRequestStatuses.PendingReview]: $localize`:@@admin.followupRequests.status.pendingReview:Pending Review`,
  [FollowupRequestStatuses.Approved]: $localize`:@@admin.followupRequests.status.approved:Approved`,
  [FollowupRequestStatuses.Rejected]: $localize`:@@admin.followupRequests.status.rejected:Rejected`,
};

export const FOLLOWUP_REQUEST_TYPE_LABELS: Record<FollowupRequestType, string> = {
  [FollowupRequestTypes.New]: $localize`:@@admin.followupRequests.type.new:New Follow-up`,
  [FollowupRequestTypes.Update]: $localize`:@@admin.followupRequests.type.update:Follow-up Update`,
};

/** Labels of the follow-up fields an update request can change. */
export const FOLLOWUP_REQUEST_FIELD_LABELS = {
  title: $localize`:@@common.title:Title`,
  severity: $localize`:@@common.severity:Severity`,
  startDate: $localize`:@@common.startDate:Start Date`,
  endDate: $localize`:@@common.endDate:End Date`,
  owner: $localize`:@@audit.followUp.owner:Owner`,
  description: $localize`:@@common.description:Description`,
} as const;

export const FOLLOWUP_REVIEW_TOAST = {
  ApprovedTitle: $localize`:@@admin.followupRequests.toast.approvedTitle:Follow-up Approved`,
  RejectedTitle: $localize`:@@admin.followupRequests.toast.rejectedTitle:Follow-up Rejected`,
  detail: (requestId: string, title: string, status: string): string =>
    $localize`:@@admin.followupRequests.toast.detail:${requestId}:requestId: (${title}:title:) is now ${status}:status:.`,
} as const;
