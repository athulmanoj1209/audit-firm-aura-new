import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, tap } from 'rxjs';
import { Store } from '@ngrx/store';
import { environment } from '@/app/environments/environment';
import { selectUserId, selectUserUserName } from '@/app/state/user/user.selector';
import { REVIEW_COMMENT_YOU_LABEL } from '../constants/report-review.constants';

/** Mirrors Cygnus.Aura.Shared.Enums.ReviewDecision (sent as a number). */
export enum ReviewDecision {
  Pending = 0,
  InProgress = 1,
  Approved = 2,
  Rejected = 3,
}

/** Mirrors Cygnus.Aura.Shared.Enums.ReviewCommentStatus. */
export enum ReviewCommentStatus {
  Open = 1,
  Resolved = 2,
  Addressed = 3,
  Reopened = 4,
}

/** Mirrors Cygnus.Aura.Shared.Enums.ReviewCommentEventType. */
export enum ReviewCommentEventType {
  Created = 1,
  Addressed = 2,
  AddressUndone = 3,
  Resolved = 4,
  Reopened = 5,
  /** Report-level (publishing) - never part of one comment's history. */
  Published = 6,
}

/**
 * One step in a comment's history (oldest first from the API).
 * levelNumber / attemptNumber = the round it belongs to; preparer steps
 * belong to the rejected round they answer.
 */
export interface ReviewCommentEvent {
  id: number;
  commentId: number;
  eventType: ReviewCommentEventType;
  actorId: number;
  actorName: string;
  /** Reopen reason; null for every other event. */
  reason: string | null;
  /**
   * Value of the commented item when the reviewer acted (Created / Resolved /
   * Reopened) - HTML for placeholders / paragraphs. Null for preparer events.
   */
  valueSnapshot: string | null;
  createdAt: Date;
  reportReviewId: number;
  levelNumber: number;
  attemptNumber: number;
}

/**
 * One reviewer comment pinned to one item of a report.
 *
 * targetKey uses the report editor's control-key format:
 *   "existing:<placeholderTemplateKeyId>" - a template heading / placeholder
 *   "custom:<clientId>"                   - a custom section / custom paragraph
 * (null when the custom item it pointed at was deleted).
 */
export interface ReviewComment {
  /** Stable key for the UI (server id, or a temporary one until saved). */
  localId: string;
  /** Server id; null = new comment not saved yet. */
  id: number | null;
  reportReviewId: number | null;
  reportId: number;
  targetKey: string | null;
  authorId: number;
  authorName: string;
  text: string;
  valueSnapshot: string | null;
  status: ReviewCommentStatus;
  levelNumber: number | null;
  attemptNumber: number | null;
  createdAt: Date;
  updatedAt: Date | null;
  /** Preparer who marked it Addressed (null while Open / Reopened). */
  addressedById: number | null;
  addressedByName: string | null;
  addressedAt: Date | null;
  resolvedAt: Date | null;
  reopenedAt: Date | null;
  /** Why the reviewer reopened it (latest). For a draft Reopen: the draft reason. */
  reopenReason: string | null;
  /** The author's Resolve / Reopen draft on an Addressed comment (null = undecided). */
  draftDecision: ReviewCommentStatus.Resolved | ReviewCommentStatus.Reopened | null;
  /** The Resolve / Reopen draft changed on the page and is not saved yet. */
  decisionUnsaved: boolean;
  /** Added or edited on the page and not saved yet. */
  unsaved: boolean;
}

/** The review attempt the logged-in reviewer has open (POST review/start). */
export interface ReviewSession {
  reportReviewId: number;
  reportId: number;
  levelNumber: number;
  attemptNumber: number;
  decision: ReviewDecision;
  reviewerId: number;
  reviewerName: string;
}

/** Result of the reviewer's Submit. */
export interface ReviewSubmitResult {
  reportId: number;
  reportReviewId: number;
  decision: ReviewDecision;
  reportStatus: number;
  currentReviewLevel: number | null;
  nextReviewerId: number | null;
  nextReviewerName: string | null;
  commentCount: number;
}

interface ApiResponse<T> {
  statusCode: number;
  data: T | null;
  errorMessage: string | null;
}

// AURA.ViewModels.ReviewCommentVm
interface ReviewCommentDto {
  reportReviewCommentId: number;
  reportReviewId: number;
  levelNumber: number;
  attemptNumber: number;
  targetKey: string | null;
  commentText: string;
  valueSnapshot: string | null;
  status: ReviewCommentStatus;
  createdById: number;
  createdByName: string;
  createdAt: string;
  updatedAt: string | null;
  addressedById: number | null;
  addressedByName: string | null;
  addressedAt: string | null;
  resolvedAt: string | null;
  reopenedAt: string | null;
  reopenReason: string | null;
  draftDecision: ReviewCommentStatus.Resolved | ReviewCommentStatus.Reopened | null;
}

// AURA.ViewModels.ReviewCommentEventVm
interface ReviewCommentEventDto {
  reportReviewCommentEventId: number;
  reportReviewCommentId: number;
  eventType: ReviewCommentEventType;
  actorId: number;
  actorName: string;
  reason: string | null;
  valueSnapshot: string | null;
  createdAt: string;
  reportReviewId: number;
  levelNumber: number;
  attemptNumber: number;
}

// AURA.DTOs.ReviewCommentItemDto
interface ReviewCommentItemPayload {
  reportReviewCommentId: number | null;
  targetKey: string;
  commentText: string;
}

// AURA.DTOs.ReviewCommentDecisionDto
interface ReviewCommentDecisionPayload {
  reportReviewCommentId: number;
  decision: ReviewCommentStatus.Resolved | ReviewCommentStatus.Reopened;
  reopenReason: string | null;
}

/**
 * Reviewer comments of the open report, backed by the review APIs.
 *
 * Works like the preparer's editor: comments are DRAFTS on the page -
 * add / update / delete only change the local list. save() sends the full
 * list of the reviewer's comments for the open attempt (the server inserts,
 * updates and deletes to match); submit() does the same and finishes the
 * attempt with Approve / Reject. Comments of earlier attempts or other
 * reviewers are read-only.
 */
@Injectable({ providedIn: 'root' })
export class ReviewCommentsService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(Store);
  private readonly baseUrl = `${environment.apiBaseUrl}/Audit`;

  private readonly currentUserId = this.store.selectSignal(selectUserId);
  readonly currentUserName = this.store.selectSignal(selectUserUserName);

  private readonly comments = signal<ReviewComment[]>([]);
  /** The reviewer's open attempt; null when not reviewing (or not allowed to). */
  readonly session = signal<ReviewSession | null>(null);
  /** A saved comment was deleted on the page and the deletion is not saved yet. */
  private readonly unsavedDeletes = signal(false);
  private nextLocalId = 1;

  /** Bumped on every load() - open history timelines close (they may be stale). */
  readonly loadCount = signal(0);

  /** The reviewer may add / edit / delete: their attempt is open and started. */
  readonly canWrite = computed(() => this.session()?.decision === ReviewDecision.InProgress);

  readonly hasUnsavedChanges = computed(
    () => this.unsavedDeletes() || this.comments().some(c => c.unsaved || c.decisionUnsaved),
  );

  /** The reviewer's own Addressed comments (earlier attempts) and their draft verdicts. */
  readonly decisionCounts = computed(() => {
    const decidable = this.comments().filter(c => this.canDecide(c));
    return {
      total: decidable.length,
      resolved: decidable.filter(c => c.draftDecision === ReviewCommentStatus.Resolved).length,
      reopened: decidable.filter(c => c.draftDecision === ReviewCommentStatus.Reopened).length,
      undecided: decidable.filter(c => c.draftDecision === null).length,
    };
  });

  /** Comments of the open attempt (what Save / Submit send). */
  readonly sessionComments = computed(() => this.comments().filter(c => this.belongsToSession(c)));

  // ── loading ────────────────────────────────────────────────────────

  /** Clears everything - call when a different report is opened. */
  reset(): void {
    this.comments.set([]);
    this.session.set(null);
    this.unsavedDeletes.set(false);
  }

  /** GET every comment of the report (all levels / attempts). */
  load(reportId: number): Observable<void> {
    return this.http.get<ApiResponse<ReviewCommentDto[]>>(`${this.baseUrl}/reports/${reportId}/review-comments`).pipe(
      tap(response => {
        this.comments.set((response.data ?? []).map(dto => this.fromDto(reportId, dto)));
        this.unsavedDeletes.set(false);
        this.loadCount.update(n => n + 1);
      }),
      map(() => undefined),
    );
  }

  /**
   * GET review-comments/{id}/history - the comment's story, oldest first
   * ([] for a comment older than the history table). Read-only: does not
   * touch the comment list. 403 when the user is not linked to the report.
   */
  getHistory(reportId: number, commentId: number): Observable<ReviewCommentEvent[]> {
    return this.http
      .get<ApiResponse<ReviewCommentEventDto[]>>(`${this.baseUrl}/reports/${reportId}/review-comments/${commentId}/history`)
      .pipe(
        map(response =>
          (response.data ?? []).map(dto => ({
            id: dto.reportReviewCommentEventId,
            commentId: dto.reportReviewCommentId,
            eventType: dto.eventType,
            actorId: dto.actorId,
            actorName: dto.actorName,
            reason: dto.reason,
            valueSnapshot: dto.valueSnapshot,
            createdAt: new Date(dto.createdAt),
            reportReviewId: dto.reportReviewId,
            levelNumber: dto.levelNumber,
            attemptNumber: dto.attemptNumber,
          })),
        ),
      );
  }

  /** POST review/start - Pending -> InProgress for the logged-in reviewer. */
  start(reportId: number): Observable<ReviewSession> {
    return this.http.post<ApiResponse<ReviewSession>>(`${this.baseUrl}/reports/${reportId}/review/start`, null).pipe(
      map(response => response.data!),
      tap(session => this.session.set(session)),
    );
  }

  // ── reading ────────────────────────────────────────────────────────

  /** Comments on one item, oldest first, as a signal. */
  commentsFor(reportId: number, targetKey: string): Signal<ReviewComment[]> {
    return computed(() => this.getFor(reportId, targetKey));
  }

  /**
   * Same as commentsFor() but a plain read - safe to call inside a caller's
   * own computed() (the comments signal is still tracked).
   */
  getFor(reportId: number, targetKey: string): ReviewComment[] {
    return this.comments()
      .filter(c => c.reportId === reportId && c.targetKey === targetKey)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  // ── draft changes (local only until save / submit) ─────────────────

  add(reportId: number, targetKey: string, text: string): void {
    const trimmed = text.trim();
    const session = this.session();
    if (!trimmed || !session || !this.canWrite()) return;

    this.comments.update(list => [
      ...list,
      {
        localId: `draft-${this.nextLocalId++}`,
        id: null,
        reportReviewId: session.reportReviewId,
        reportId,
        targetKey,
        authorId: this.currentUserId() ?? session.reviewerId,
        authorName: this.currentUserName() ?? session.reviewerName,
        text: trimmed,
        valueSnapshot: null,
        status: ReviewCommentStatus.Open,
        levelNumber: session.levelNumber,
        attemptNumber: session.attemptNumber,
        createdAt: new Date(),
        updatedAt: null,
        addressedById: null,
        addressedByName: null,
        addressedAt: null,
        resolvedAt: null,
        reopenedAt: null,
        reopenReason: null,
        draftDecision: null,
        decisionUnsaved: false,
        unsaved: true,
      },
    ]);
  }

  /** Only the author, only in the open attempt. */
  update(localId: string, text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;

    this.comments.update(list =>
      list.map(c =>
        c.localId === localId && this.canEdit(c) && c.text !== trimmed
          ? { ...c, text: trimmed, updatedAt: c.id === null ? null : new Date(), unsaved: true }
          : c,
      ),
    );
  }

  /** Only the author, only in the open attempt. */
  delete(localId: string): void {
    const target = this.comments().find(c => c.localId === localId);
    if (!target || !this.canEdit(target)) return;

    if (target.id !== null) this.unsavedDeletes.set(true);
    this.comments.update(list => list.filter(c => c.localId !== localId));
  }

  // ── reviewer: Resolve / Reopen drafts on Addressed comments ────────
  // Local only - Save stores them as drafts (only the reviewer sees them),
  // Submit makes them final (Status changes, the preparer sees them).

  /** Own comment from an earlier attempt that the preparer marked Addressed. */
  canDecide(comment: ReviewComment): boolean {
    return this.canWrite()
      && this.isMine(comment)
      && comment.id !== null
      && comment.status === ReviewCommentStatus.Addressed
      && !this.belongsToSession(comment);
  }

  resolve(localId: string): void {
    this.setDecision(localId, ReviewCommentStatus.Resolved, null);
  }

  /** Reopen needs a reason (why the fix is not accepted). */
  reopen(localId: string, reason: string): void {
    const trimmed = reason.trim();
    if (!trimmed) return;
    this.setDecision(localId, ReviewCommentStatus.Reopened, trimmed);
  }

  /** Back to undecided. */
  clearDecision(localId: string): void {
    this.setDecision(localId, null, null);
  }

  // ── save / submit ──────────────────────────────────────────────────

  /**
   * PUT review/comments - stores the open attempt's comments and the
   * Resolve / Reopen drafts; the review stays InProgress. Returns how many
   * comments the open attempt now has.
   */
  save(reportId: number): Observable<number> {
    return this.http
      .put<ApiResponse<ReviewCommentDto[]>>(`${this.baseUrl}/reports/${reportId}/review/comments`, {
        comments: this.draftPayload(),
        decisions: this.decisionPayload(),
      })
      .pipe(
        // The server returns every comment this reviewer may see, drafts included.
        tap(response => {
          this.comments.set((response.data ?? []).map(dto => this.fromDto(reportId, dto)));
          this.unsavedDeletes.set(false);
        }),
        map(() => this.sessionComments().length),
      );
  }

  /** POST review/submit - stores the comments + decisions and finishes the attempt. */
  submit(reportId: number, decision: ReviewDecision.Approved | ReviewDecision.Rejected, overallComment: string | null): Observable<ReviewSubmitResult> {
    return this.http
      .post<ApiResponse<ReviewSubmitResult>>(`${this.baseUrl}/reports/${reportId}/review/submit`, {
        comments: this.draftPayload(),
        decisions: this.decisionPayload(),
        decision,
        overallComment: overallComment?.trim() || null,
      })
      .pipe(
        map(response => response.data!),
        tap(result => {
          // The attempt is finished: its comments are now history.
          this.session.update(s => (s ? { ...s, decision: result.decision } : s));
          this.unsavedDeletes.set(false);
        }),
        // Reload so the final statuses (Resolved / Reopened) show.
        switchMap(result => this.load(reportId).pipe(map(() => result))),
      );
  }

  // ── preparer: Mark Addressed / Undo (saved at once, no draft) ──────

  /** POST review-comments/{id}/address - Open / Reopened -> Addressed. */
  markAddressed(reportId: number, comment: ReviewComment): Observable<ReviewComment> {
    return this.http
      .post<ApiResponse<ReviewCommentDto>>(`${this.baseUrl}/reports/${reportId}/review-comments/${comment.id}/address`, null)
      .pipe(map(response => this.replaceComment(reportId, comment.localId, response.data!)));
  }

  /** DELETE review-comments/{id}/address - Addressed -> Open (or Reopened). */
  undoAddressed(reportId: number, comment: ReviewComment): Observable<ReviewComment> {
    return this.http
      .delete<ApiResponse<ReviewCommentDto>>(`${this.baseUrl}/reports/${reportId}/review-comments/${comment.id}/address`)
      .pipe(map(response => this.replaceComment(reportId, comment.localId, response.data!)));
  }

  /** Still needs the preparer's fix (blocks the resubmit). */
  isAddressable(comment: ReviewComment): boolean {
    return comment.id !== null
      && (comment.status === ReviewCommentStatus.Open || comment.status === ReviewCommentStatus.Reopened);
  }

  isAddressed(comment: ReviewComment): boolean {
    return comment.status === ReviewCommentStatus.Addressed;
  }

  /** Comments the preparer must handle: Open / Reopened (to do) + Addressed (done). */
  readonly addressProgress = computed(() => {
    const relevant = this.comments().filter(c => this.isAddressable(c) || this.isAddressed(c));
    return { addressed: relevant.filter(c => this.isAddressed(c)).length, total: relevant.length };
  });

  /** "You" when the logged-in auditor addressed it, otherwise the preparer's name. */
  addressedLabel(comment: ReviewComment): string {
    return comment.addressedById !== null && comment.addressedById === this.currentUserId()
      ? REVIEW_COMMENT_YOU_LABEL
      : comment.addressedByName ?? '';
  }

  // ── permissions / display ──────────────────────────────────────────

  isMine(comment: ReviewComment): boolean {
    return comment.authorId === this.currentUserId();
  }

  /** Edit / delete: own comment of the open, started attempt (saved or not). */
  canEdit(comment: ReviewComment): boolean {
    return this.canWrite() && this.isMine(comment) && this.belongsToSession(comment);
  }

  /** "You" for the logged-in auditor's comments, otherwise the author's name. */
  authorLabel(comment: ReviewComment): string {
    return this.isMine(comment) ? REVIEW_COMMENT_YOU_LABEL : comment.authorName;
  }

  /** "You" when the history event was done by the logged-in auditor. */
  actorLabel(event: ReviewCommentEvent): string {
    return event.actorId === this.currentUserId() ? REVIEW_COMMENT_YOU_LABEL : event.actorName;
  }

  // ── internals ──────────────────────────────────────────────────────

  private belongsToSession(comment: ReviewComment): boolean {
    const session = this.session();
    return !!session && comment.reportReviewId === session.reportReviewId;
  }

  private draftPayload(): ReviewCommentItemPayload[] {
    return this.sessionComments().map(c => ({
      reportReviewCommentId: c.id,
      targetKey: c.targetKey ?? '',
      commentText: c.text,
    }));
  }

  /** Every Resolve / Reopen draft on the page (a missing comment = undecided). */
  private decisionPayload(): ReviewCommentDecisionPayload[] {
    return this.comments()
      .filter(c => c.id !== null && c.draftDecision !== null && this.canDecide(c))
      .map(c => ({
        reportReviewCommentId: c.id!,
        decision: c.draftDecision!,
        reopenReason: c.draftDecision === ReviewCommentStatus.Reopened ? c.reopenReason : null,
      }));
  }

  private setDecision(
    localId: string,
    decision: ReviewCommentStatus.Resolved | ReviewCommentStatus.Reopened | null,
    reason: string | null,
  ): void {
    this.comments.update(list =>
      list.map(c =>
        c.localId === localId && this.canDecide(c)
          ? { ...c, draftDecision: decision, reopenReason: reason, decisionUnsaved: true }
          : c,
      ),
    );
  }

  /** Swaps one comment for the server's updated copy; returns the new one. */
  private replaceComment(reportId: number, localId: string, dto: ReviewCommentDto): ReviewComment {
    const updated = this.fromDto(reportId, dto);
    this.comments.update(list => list.map(c => (c.localId === localId ? updated : c)));
    return updated;
  }

  private fromDto(reportId: number, dto: ReviewCommentDto): ReviewComment {
    return {
      localId: `saved-${dto.reportReviewCommentId}`,
      id: dto.reportReviewCommentId,
      reportReviewId: dto.reportReviewId,
      reportId,
      targetKey: dto.targetKey,
      authorId: dto.createdById,
      authorName: dto.createdByName,
      text: dto.commentText,
      valueSnapshot: dto.valueSnapshot,
      status: dto.status,
      levelNumber: dto.levelNumber,
      attemptNumber: dto.attemptNumber,
      createdAt: new Date(dto.createdAt),
      updatedAt: dto.updatedAt ? new Date(dto.updatedAt) : null,
      addressedById: dto.addressedById ?? null,
      addressedByName: dto.addressedByName ?? null,
      addressedAt: dto.addressedAt ? new Date(dto.addressedAt) : null,
      resolvedAt: dto.resolvedAt ? new Date(dto.resolvedAt) : null,
      reopenedAt: dto.reopenedAt ? new Date(dto.reopenedAt) : null,
      reopenReason: dto.reopenReason ?? null,
      draftDecision: dto.draftDecision ?? null,
      decisionUnsaved: false,
      unsaved: false,
    };
  }
}
