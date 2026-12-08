import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { Observable } from 'rxjs';
import {
  ReviewComment,
  ReviewCommentEvent,
  ReviewCommentEventType,
  ReviewCommentStatus,
  ReviewCommentsService,
} from '../services/review-comments.service';
import { REVIEW_COMMENT_YOU_LABEL } from '../constants/report-review.constants';

// Timeline wording + dot colour (matches the status badge colours).
const EVENT_LABELS: Record<ReviewCommentEventType, { verb: string; modifier: string }> = {
  [ReviewCommentEventType.Created]: { verb: 'commented', modifier: 'open' },
  [ReviewCommentEventType.Addressed]: { verb: 'marked addressed', modifier: 'addressed' },
  [ReviewCommentEventType.AddressUndone]: { verb: 'undid addressed', modifier: 'undone' },
  [ReviewCommentEventType.Resolved]: { verb: 'resolved', modifier: 'resolved' },
  [ReviewCommentEventType.Reopened]: { verb: 'reopened', modifier: 'reopened' },
  // Report-level - the comment history API never returns it; listed for completeness.
  [ReviewCommentEventType.Published]: { verb: 'published the report', modifier: 'resolved' },
};

/** One round (level · attempt) of a comment's history. */
interface HistoryRound {
  reportReviewId: number;
  label: string;
  events: ReviewCommentEvent[];
}

/** The inline history of one comment card (keyed by the card's localId). */
interface HistoryState {
  loading: boolean;
  error: string | null;
  rounds: HistoryRound[];
}

// Status badge text + colour modifier per ReviewCommentStatus.
const STATUS_BADGES: Record<ReviewCommentStatus, { label: string; modifier: string }> = {
  [ReviewCommentStatus.Open]: { label: 'Open', modifier: 'open' },
  [ReviewCommentStatus.Addressed]: { label: 'Addressed', modifier: 'addressed' },
  [ReviewCommentStatus.Resolved]: { label: 'Resolved', modifier: 'resolved' },
  [ReviewCommentStatus.Reopened]: { label: 'Reopened', modifier: 'reopened' },
};

// Soft, readable avatar colours (Word-style coloured initials). Picked per
// author id, so the same reviewer always gets the same colour.
const AVATAR_COLORS = ['#2563eb', '#9333ea', '#db2777', '#ea580c', '#059669', '#0891b2', '#4f46e5', '#ca8a04'];

/**
 * Word-style comment margin for ONE report item (heading, placeholder, custom
 * section or custom paragraph): a "New comment" button, a composer card, and
 * one balloon card per comment with the author's avatar, name ("You" for the
 * logged-in auditor), review level / attempt, time and text.
 *
 * Posting, editing and deleting only change the page's DRAFT - the editor's
 * Save / Submit buttons send them to the server. Only the author can edit /
 * delete, and only their comments of the open (not yet submitted) attempt.
 *
 * Preparer (canAddress): "Mark Addressed" on Open / Reopened comments and
 * "Undo" on Addressed ones - each click is saved at once.
 *
 * Reviewer (review mode): "Resolve" / "Reopen" (with a required reason) on
 * their own comments the preparer marked Addressed - drafts, stored by the
 * editor's Save and made final by Submit.
 */
@Component({
  selector: 'app-review-comment-thread',
  imports: [DatePipe, TooltipModule],
  templateUrl: './review-comment-thread.component.html',
  styleUrl: './review-comment-thread.component.scss',
})
export class ReviewCommentThreadComponent {
  private readonly commentsSvc = inject(ReviewCommentsService);
  // Provided by the parent report editor (providers: [MessageService]).
  private readonly messageService = inject(MessageService);

  readonly reportId = input.required<number>();
  readonly targetKey = input.required<string>();
  /** Show the "New comment" button (review mode + the item is commentable). */
  readonly canAdd = input(false);
  /** Allow edit / delete of the current auditor's own comments (review mode). */
  readonly allowEdit = input(false);
  /** Preparer of a Rejected report: show Mark Addressed / Undo. */
  readonly canAddress = input(false);

  /** localId of the comment whose Mark Addressed / Undo request is running. */
  readonly busyId = signal<string | null>(null);

  readonly comments = computed(() => this.commentsSvc.getFor(this.reportId(), this.targetKey()));

  readonly composerOpen = signal(false);
  readonly draft = signal('');

  readonly editingId = signal<string | null>(null);
  readonly editDraft = signal('');

  /** localId of the comment whose "Why is the fix not accepted?" box is open. */
  readonly reopeningId = signal<string | null>(null);
  readonly reopenDraft = signal('');

  readonly youLabel = REVIEW_COMMENT_YOU_LABEL;
  readonly currentUserName = computed(() => this.commentsSvc.currentUserName() ?? this.youLabel);

  /** Open history timelines, by comment localId (absent = closed). */
  readonly history = signal<Record<string, HistoryState>>({});

  constructor() {
    // The comment list was reloaded (e.g. after Submit): close the timelines,
    // they may be out of date. The next expand fetches them again.
    effect(() => {
      this.commentsSvc.loadCount();
      untracked(() => this.history.set({}));
    });
  }

  // ── composer ───────────────────────────────────────────────────────
  openComposer(): void {
    this.draft.set('');
    this.composerOpen.set(true);
  }

  cancelComposer(): void {
    this.composerOpen.set(false);
    this.draft.set('');
  }

  post(): void {
    if (!this.draft().trim()) return;
    this.commentsSvc.add(this.reportId(), this.targetKey(), this.draft());
    this.cancelComposer();
  }

  // ── edit / delete own comment ──────────────────────────────────────
  startEdit(comment: ReviewComment): void {
    this.editingId.set(comment.localId);
    this.editDraft.set(comment.text);
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editDraft.set('');
  }

  saveEdit(comment: ReviewComment): void {
    if (!this.editDraft().trim()) return;
    this.commentsSvc.update(comment.localId, this.editDraft());
    this.cancelEdit();
  }

  remove(comment: ReviewComment): void {
    this.commentsSvc.delete(comment.localId);
    if (this.editingId() === comment.localId) this.cancelEdit();
  }

  // ── reviewer: Resolve / Reopen (drafts until Save / Submit) ────────
  canDecide(comment: ReviewComment): boolean {
    return this.allowEdit() && this.commentsSvc.canDecide(comment);
  }

  resolve(comment: ReviewComment): void {
    this.commentsSvc.resolve(comment.localId);
    this.cancelReopen();
  }

  startReopen(comment: ReviewComment): void {
    this.reopeningId.set(comment.localId);
    // Editing an existing draft Reopen: start from its reason.
    this.reopenDraft.set(comment.draftDecision === ReviewCommentStatus.Reopened ? comment.reopenReason ?? '' : '');
  }

  cancelReopen(): void {
    this.reopeningId.set(null);
    this.reopenDraft.set('');
  }

  confirmReopen(comment: ReviewComment): void {
    if (!this.reopenDraft().trim()) return;
    this.commentsSvc.reopen(comment.localId, this.reopenDraft());
    this.cancelReopen();
  }

  clearDecision(comment: ReviewComment): void {
    this.commentsSvc.clearDecision(comment.localId);
    this.cancelReopen();
  }

  isDraftResolve(comment: ReviewComment): boolean {
    return comment.draftDecision === ReviewCommentStatus.Resolved;
  }

  isDraftReopen(comment: ReviewComment): boolean {
    return comment.draftDecision === ReviewCommentStatus.Reopened;
  }

  /** Final reopen reason (after Submit) - shown to everyone. */
  showReopenReason(comment: ReviewComment): boolean {
    return !!comment.reopenReason && comment.draftDecision === null;
  }

  onReopenKeydown(event: KeyboardEvent, comment: ReviewComment): void {
    event.stopPropagation();
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      this.confirmReopen(comment);
    } else if (event.key === 'Escape') {
      this.cancelReopen();
    }
  }

  // ── preparer: Mark Addressed / Undo ────────────────────────────────
  markAddressed(comment: ReviewComment): void {
    this.runAddressAction(comment, this.commentsSvc.markAddressed(this.reportId(), comment), 'Could not mark the comment as addressed.');
  }

  undoAddressed(comment: ReviewComment): void {
    this.runAddressAction(comment, this.commentsSvc.undoAddressed(this.reportId(), comment), 'Could not undo.');
  }

  private runAddressAction(comment: ReviewComment, request: Observable<ReviewComment>, fallback: string): void {
    if (this.busyId()) return;
    this.busyId.set(comment.localId);
    request.subscribe({
      next: () => {
        this.busyId.set(null);
        // A new Addressed / AddressUndone event exists - refresh an open timeline.
        if (this.history()[comment.localId]) this.loadHistory(comment);
      },
      error: (err) => {
        this.busyId.set(null);
        // Backend sends a plain string (e.g. "comments can only be addressed while report 10 is Rejected").
        const detail = typeof err?.error === 'string' && err.error.trim() ? err.error : (err?.error?.errorMessage ?? fallback);
        this.messageService.add({ severity: 'error', summary: 'Review Comment', detail });
      },
    });
  }

  showAddressButton(comment: ReviewComment): boolean {
    return this.canAddress() && this.commentsSvc.isAddressable(comment);
  }

  showUndoButton(comment: ReviewComment): boolean {
    return this.canAddress() && this.commentsSvc.isAddressed(comment);
  }

  statusBadge(comment: ReviewComment): { label: string; modifier: string } | null {
    // Unsaved reviewer drafts have no real status yet.
    return comment.id === null ? null : STATUS_BADGES[comment.status] ?? null;
  }

  addressedLabel(comment: ReviewComment): string {
    return this.commentsSvc.addressedLabel(comment);
  }

  isAddressed(comment: ReviewComment): boolean {
    return this.commentsSvc.isAddressed(comment);
  }

  // ── history timeline ───────────────────────────────────────────────
  /** Saved comments only - a page draft has no history yet. */
  hasHistory(comment: ReviewComment): boolean {
    return comment.id !== null;
  }

  historyOf(comment: ReviewComment): HistoryState | undefined {
    return this.history()[comment.localId];
  }

  /** Expand fetches every time (never stale); collapse just forgets it. */
  toggleHistory(comment: ReviewComment): void {
    if (this.historyOf(comment)) {
      this.history.update(({ [comment.localId]: _closed, ...rest }) => rest);
    } else {
      this.loadHistory(comment);
    }
  }

  private loadHistory(comment: ReviewComment): void {
    if (comment.id === null) return;
    const key = comment.localId;
    const previous = this.history()[key];
    this.setHistory(key, { loading: true, error: null, rounds: previous?.rounds ?? [] });

    this.commentsSvc.getHistory(this.reportId(), comment.id).subscribe({
      next: events => {
        // Closed while loading - stay closed.
        if (!this.history()[key]) return;
        this.setHistory(key, { loading: false, error: null, rounds: this.toRounds(events) });
      },
      error: () => {
        if (!this.history()[key]) return;
        this.setHistory(key, { loading: false, error: 'Could not load the history.', rounds: [] });
      },
    });
  }

  private setHistory(key: string, state: HistoryState): void {
    this.history.update(all => ({ ...all, [key]: state }));
  }

  /** Events arrive oldest first; consecutive events of one round form a group. */
  private toRounds(events: ReviewCommentEvent[]): HistoryRound[] {
    const rounds: HistoryRound[] = [];
    for (const event of events) {
      const last = rounds[rounds.length - 1];
      if (last?.reportReviewId === event.reportReviewId) {
        last.events.push(event);
      } else {
        rounds.push({
          reportReviewId: event.reportReviewId,
          label: `L${event.levelNumber} · Attempt ${event.attemptNumber}`,
          events: [event],
        });
      }
    }
    return rounds;
  }

  /** Event ids whose value is shown in full ("Show more"). */
  readonly expandedValues = signal<ReadonlySet<number>>(new Set());

  /** "On value" / "Rejected value" / "Accepted value" - what the snapshot means. */
  valueLabel(event: ReviewCommentEvent): string {
    switch (event.eventType) {
      case ReviewCommentEventType.Reopened: return 'Rejected value';
      case ReviewCommentEventType.Resolved: return 'Accepted value';
      default: return 'On value';
    }
  }

  /** The snapshot as plain text (placeholder / paragraph values are HTML). Never rendered as HTML. */
  valueText(event: ReviewCommentEvent): string {
    const html = event.valueSnapshot ?? '';
    const text = new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '';
    return text.replace(/\s+/g, ' ').trim();
  }

  /** Long values are cut to 3 lines until expanded. */
  isLongValue(event: ReviewCommentEvent): boolean {
    return this.valueText(event).length > 120;
  }

  isValueExpanded(event: ReviewCommentEvent): boolean {
    return this.expandedValues().has(event.id);
  }

  toggleValue(event: ReviewCommentEvent): void {
    this.expandedValues.update(ids => {
      const next = new Set(ids);
      if (next.has(event.id)) next.delete(event.id);
      else next.add(event.id);
      return next;
    });
  }

  isCreated(event: ReviewCommentEvent): boolean {
    return event.eventType === ReviewCommentEventType.Created;
  }

  eventLabel(event: ReviewCommentEvent): { verb: string; modifier: string } {
    return EVENT_LABELS[event.eventType] ?? { verb: 'updated', modifier: 'undone' };
  }

  actorLabel(event: ReviewCommentEvent): string {
    return this.commentsSvc.actorLabel(event);
  }

  // ── keyboard ───────────────────────────────────────────────────────
  // The comment box lives inside the PrimeNG <p-tree>, which would otherwise
  // swallow Space / Enter / arrow keys for node navigation - so every key is
  // stopped here. Ctrl/Cmd+Enter submits, Escape cancels (like Word).
  onComposerKeydown(event: KeyboardEvent): void {
    event.stopPropagation();
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      this.post();
    } else if (event.key === 'Escape') {
      this.cancelComposer();
    }
  }

  onEditKeydown(event: KeyboardEvent, comment: ReviewComment): void {
    event.stopPropagation();
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      this.saveEdit(comment);
    } else if (event.key === 'Escape') {
      this.cancelEdit();
    }
  }

  // ── display helpers ────────────────────────────────────────────────
  isMine(comment: ReviewComment): boolean {
    return this.commentsSvc.isMine(comment);
  }

  canEdit(comment: ReviewComment): boolean {
    return this.allowEdit() && this.commentsSvc.canEdit(comment);
  }

  authorLabel(comment: ReviewComment): string {
    return this.commentsSvc.authorLabel(comment);
  }

  initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]!.toUpperCase())
      .join('');
  }

  avatarColor(authorId: number | string | null | undefined): string {
    let hash = 0;
    for (const ch of String(authorId ?? '')) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }
}
