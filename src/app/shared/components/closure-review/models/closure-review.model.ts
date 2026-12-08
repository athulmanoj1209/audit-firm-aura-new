/* ── Closure review: shared by the Finding / Follow-up closure drawers (review
 *    mode) and the admin Closure Requests queue. ───────────────────────────── */

/** Values match the review-queue status chips (status--pending_review / approved / rejected). */
export const ClosureRequestStatuses = {
  PendingReview: 'pending_review',
  Approved: 'approved',
  Rejected: 'rejected',
} as const;
export type ClosureRequestStatus = typeof ClosureRequestStatuses[keyof typeof ClosureRequestStatuses];

export const ClosureReviewActions = {
  Approve: 'approve',
  Reject: 'reject',
} as const;
export type ClosureReviewAction = typeof ClosureReviewActions[keyof typeof ClosureReviewActions];

/** An evidence file already stored on a closure request (metadata only). */
export interface ClosureEvidenceFile {
  name: string;
  size: number;
  url?: string;
}

/** A recorded review decision. */
export interface ClosureReview {
  action: ClosureReviewAction;
  comments: string;
  reviewedBy: string;
  reviewedAt: Date;
  /** Labels of the closure fields the reviewer changed before approving. */
  changedFields: string[];
}

/**
 * Passed to a closure drawer to open it in review mode: the drawer shows the
 * requester's submission (editable while pending), and its footer shows only
 * Approve / Reject. Once decided, the drawer opens read-only.
 */
export interface ClosureReviewContext {
  requestId: string;
  status: ClosureRequestStatus;
  submittedBy: string;
  submittedAt: Date;
  evidence: ClosureEvidenceFile[];
  /** The decision, when the request has already been reviewed. */
  review?: ClosureReview;
}

/** What a closure drawer in review mode returns alongside the (edited) closure values. */
export interface ClosureReviewOutcome extends ClosureReview {
  requestId: string;
  /** Stored evidence the reviewer kept. */
  keptEvidence: ClosureEvidenceFile[];
  /** New files the reviewer attached. */
  addedEvidence: File[];
}
