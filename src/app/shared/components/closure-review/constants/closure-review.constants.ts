/* ── Closure review: labels, limits & copy ──────────────────────────────── */

import {
  ClosureRequestStatuses,
  ClosureReviewActions,
  type ClosureRequestStatus,
  type ClosureReviewAction,
} from '../models/closure-review.model';

export const CLOSURE_REVIEW_LIMITS = {
  CommentsMax: 1000,
} as const;

export const CLOSURE_REQUEST_STATUS_LABELS: Record<ClosureRequestStatus, string> = {
  [ClosureRequestStatuses.PendingReview]: $localize`:@@common.pendingReview:Pending Review`,
  [ClosureRequestStatuses.Approved]: $localize`:@@common.approved:Approved`,
  [ClosureRequestStatuses.Rejected]: $localize`:@@common.rejected:Rejected`,
};

export const CLOSURE_REVIEW_ACTION_LABELS: Record<ClosureReviewAction, string> = {
  [ClosureReviewActions.Approve]: $localize`:@@closureReview.approve:Approve`,
  [ClosureReviewActions.Reject]: $localize`:@@closureReview.reject:Reject`,
};

export const CLOSURE_REVIEW_PLACEHOLDERS = {
  Comments: $localize`:@@closureReview.commentsPlaceholder:Explain your decision. Comments are shared with the requester…`,
} as const;

export const CLOSURE_REVIEW_ERRORS = {
  CommentsRequired: $localize`:@@closureReview.error.commentsRequired:Comments are required when rejecting a closure.`,
  CommentsMax: $localize`:@@closureReview.error.commentsMax:Keep comments under ${CLOSURE_REVIEW_LIMITS.CommentsMax}:max: characters.`,
} as const;

/** Label for the "evidence changed" entry in a review's changed-field list. */
export const CLOSURE_REVIEW_EVIDENCE_FIELD = $localize`:@@closureReview.evidenceField:Evidence`;
