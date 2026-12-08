import { signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';

import { CLOSURE_REVIEW_EVIDENCE_FIELD, CLOSURE_REVIEW_LIMITS } from '../constants/closure-review.constants';
import {
  ClosureRequestStatuses,
  ClosureReviewActions,
  type ClosureEvidenceFile,
  type ClosureReviewAction,
  type ClosureReviewContext,
  type ClosureReviewOutcome,
} from '../models/closure-review.model';

/** Treats null, undefined and blank strings alike, and compares dates by day. */
function normalise(v: unknown): unknown {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toDateString();
  if (typeof v === 'string') return v.trim() || null;
  return v;
}

/**
 * Review-mode state for a closure drawer. The drawer creates one from its
 * DRAWER_DATA; without a review context `isReview` is false and nothing changes.
 */
export class ClosureReviewState {
  readonly isReview: boolean;
  /** Already reviewed: the drawer shows the request and decision read-only. */
  readonly readOnly: boolean;

  readonly comments = new FormControl('', {
    nonNullable: true,
    validators: Validators.maxLength(CLOSURE_REVIEW_LIMITS.CommentsMax),
  });

  /** Evidence stored on the request; the reviewer can remove files while pending. */
  readonly storedEvidence = signal<ClosureEvidenceFile[]>([]);

  private readonly initialEvidenceCount: number;
  private initialValues: Record<string, unknown> = {};

  constructor(readonly context: ClosureReviewContext | undefined) {
    this.isReview = !!context;
    this.readOnly = !!context && context.status !== ClosureRequestStatuses.PendingReview;
    this.storedEvidence.set([...(context?.evidence ?? [])]);
    this.initialEvidenceCount = context?.evidence.length ?? 0;
    if (this.readOnly) this.comments.disable();
  }

  removeStoredFile(index: number): void {
    this.storedEvidence.update(list => list.filter((_, i) => i !== index));
  }

  /** Snapshot of the closure values as submitted, to report what the reviewer changed. */
  captureInitial(values: Record<string, unknown>): void {
    this.initialValues = { ...values };
  }

  /** Comments are optional on approval and required on rejection. Returns whether they're valid. */
  validateComments(action: ClosureReviewAction): boolean {
    this.comments.setValidators(action === ClosureReviewActions.Reject
      ? [Validators.required, Validators.maxLength(CLOSURE_REVIEW_LIMITS.CommentsMax)]
      : Validators.maxLength(CLOSURE_REVIEW_LIMITS.CommentsMax));
    this.comments.updateValueAndValidity();
    this.comments.markAsTouched();
    return this.comments.valid;
  }

  /**
   * Builds the review result. `labels` maps each tracked form field to the
   * label reported when the reviewer changed it.
   */
  outcome(
    action: ClosureReviewAction,
    reviewedBy: string,
    finalValues: Record<string, unknown>,
    labels: Record<string, string>,
    addedEvidence: File[],
  ): ClosureReviewOutcome {
    const changedFields = Object.keys(labels)
      .filter(key => normalise(this.initialValues[key]) !== normalise(finalValues[key]))
      .map(key => labels[key]);
    const evidenceChanged = addedEvidence.length > 0 || this.storedEvidence().length !== this.initialEvidenceCount;
    if (evidenceChanged) changedFields.push(CLOSURE_REVIEW_EVIDENCE_FIELD);

    return {
      requestId:     this.context!.requestId,
      action,
      comments:      this.comments.value.trim(),
      reviewedBy,
      reviewedAt:    new Date(),
      // Edits only count when the closure is approved.
      changedFields: action === ClosureReviewActions.Approve ? changedFields : [],
      keptEvidence:  this.storedEvidence(),
      addedEvidence,
    };
  }
}
