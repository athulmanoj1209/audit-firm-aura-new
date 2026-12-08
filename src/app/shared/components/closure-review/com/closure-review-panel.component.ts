import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { TextareaModule } from 'primeng/textarea';

import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import {
  CLOSURE_REQUEST_STATUS_LABELS,
  CLOSURE_REVIEW_ACTION_LABELS,
  CLOSURE_REVIEW_ERRORS,
  CLOSURE_REVIEW_LIMITS,
  CLOSURE_REVIEW_PLACEHOLDERS,
} from '../constants/closure-review.constants';
import type { ClosureReviewState } from '../state/closure-review-state';

/**
 * Review section shown at the top of a closure drawer in review mode:
 * request details, the recorded decision (if any) and the reviewer's comments.
 */
@Component({
  selector: 'app-closure-review-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TextareaModule, DrawIconComponent],
  templateUrl: './closure-review-panel.component.html',
  // Same info-card / form styles as the closure drawers.
  styleUrls: [
    '../../../../features/audits/audit-execution/findings/com/finding-closure/finding-closure.component.scss',
    './closure-review-panel.component.scss',
  ],
})
export class ClosureReviewPanelComponent {
  readonly state = input.required<ClosureReviewState>();
  /** Shows comment errors once the reviewer has tried to submit. */
  readonly submitted = input(false);

  readonly limits       = CLOSURE_REVIEW_LIMITS;
  readonly errors       = CLOSURE_REVIEW_ERRORS;
  readonly placeholders = CLOSURE_REVIEW_PLACEHOLDERS;
  readonly statusLabels = CLOSURE_REQUEST_STATUS_LABELS;
  readonly actionLabels = CLOSURE_REVIEW_ACTION_LABELS;

  commentsInvalid(): boolean {
    const c = this.state().comments;
    return c.invalid && (this.submitted() || c.touched);
  }
}
