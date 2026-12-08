import { Component, computed, ElementRef, inject, signal, viewChild, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { MultiSelectModule } from 'primeng/multiselect';
import { ConfirmActionDialogComponent } from '@/app/shared/components/confirm-action-dialog/com/confirm-action-dialog.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';
import {
  MessageFilters,
  MessageRoles,
  type MessageFilter,
  type MessageRole,
  MESSAGE_DELETE_ACTION,
  MESSAGE_MAX_LENGTH,
  MESSAGE_NEW_DIALOG_WIDTH,
  MESSAGE_PREVIEW_LENGTH,
  MESSAGE_TRUNCATE_SUFFIX,
} from '../constants/messages.constants';
import { MESSAGE_FILTER_OPTIONS, MESSAGE_ROLE_LABELS } from '../constants/messages-labels.constants';
import {
  MESSAGE_COMPOSER_PLACEHOLDER,
  MESSAGE_EMPTY_LIST,
  MESSAGE_NO_SELECTION,
  MESSAGE_PARTICIPANTS_PLACEHOLDER,
  MESSAGE_SEARCH_PLACEHOLDER,
  MESSAGE_SUBJECT_PLACEHOLDER,
} from '../constants/messages-text.constants';
import type { ChatMessage, MessageUser, Conversation } from '../models/message.model';
import { MessagesStateService } from '../services/messages-state.service';

interface ContactOption extends MessageUser {
  label: string;
}

@Component({
  selector: 'app-messages',
  imports: [
    CommonModule, FormsModule, InputTextModule, TextareaModule, ButtonModule, TooltipModule, DialogModule, MultiSelectModule,
    ConfirmActionDialogComponent, DrawIconComponent, BackButtonComponent,
  ],
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.scss',
})
export class Messages {
  private readonly state = inject(MessagesStateService);
  private readonly threadEl = viewChild<ElementRef<HTMLElement>>('thread');

  // Exposed for the template.
  readonly MessageRoles = MessageRoles;
  readonly filterOptions      = MESSAGE_FILTER_OPTIONS;
  readonly roleLabels         = MESSAGE_ROLE_LABELS;
  readonly emptyList          = MESSAGE_EMPTY_LIST;
  readonly noSelection        = MESSAGE_NO_SELECTION;
  readonly searchPlaceholder  = MESSAGE_SEARCH_PLACEHOLDER;
  readonly composerPlaceholder = MESSAGE_COMPOSER_PLACEHOLDER;
  readonly participantsPlaceholder = MESSAGE_PARTICIPANTS_PLACEHOLDER;
  readonly subjectPlaceholder = MESSAGE_SUBJECT_PLACEHOLDER;
  readonly newDialogWidth     = MESSAGE_NEW_DIALOG_WIDTH;
  readonly messageMaxLength   = MESSAGE_MAX_LENGTH;
  readonly deleteAction       = MESSAGE_DELETE_ACTION;

  readonly currentUserId = this.state.currentUserId;
  readonly currentUser   = this.state.currentUser;
  readonly totalUnread   = this.state.totalUnread;

  // ── List state ─────────────────────────────────────────────────────────────
  readonly searchQuery  = signal('');
  readonly activeFilter = signal<MessageFilter>(MessageFilters.All);
  readonly selectedId   = signal<number | null>(null);

  readonly filteredConversations = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const filter = this.activeFilter();

    return this.state.conversations().filter(c => {
      const others = this.state.otherParticipants(c);

      if (filter === MessageFilters.Unread && this.state.unreadCount(c) === 0) return false;
      if (filter === MessageFilters.Clients && !others.some(u => u.role === MessageRoles.Client)) return false;
      if (filter === MessageFilters.Auditors && others.some(u => u.role === MessageRoles.Client)) return false;

      return !q ||
        c.subject.toLowerCase().includes(q) ||
        (c.auditRef ?? '').toLowerCase().includes(q) ||
        others.some(u => u.name.toLowerCase().includes(q)) ||
        c.messages.some(m => m.text.toLowerCase().includes(q));
    });
  });

  readonly selectedConversation = computed(() =>
    this.state.conversations().find(c => c.id === this.selectedId()) ?? null
  );

  // ── Composer ───────────────────────────────────────────────────────────────
  draft = '';

  // ── New conversation dialog ────────────────────────────────────────────────
  showNewDialog = false;
  newSubject = '';
  newAuditRef = '';
  newParticipantIds: number[] = [];
  newMessage = '';

  readonly contactOptions = computed<ContactOption[]>(() =>
    this.state.contacts().map(u => ({ ...u, label: `${u.name} · ${this.roleLabels[u.role]}` }))
  );

  // ── Delete ─────────────────────────────────────────────────────────────────
  showConfirmDialog = false;
  confirmTarget: { id: number; name: string } | null = null;

  constructor() {
    // Keep the thread scrolled to the newest message whenever the open conversation changes.
    effect(() => {
      const messageCount = this.selectedConversation()?.messages.length ?? 0; // tracks new messages too
      if (messageCount) queueMicrotask(() => this.scrollToBottom());
    });
  }

  // ── Conversation list ──────────────────────────────────────────────────────
  selectConversation(conversation: Conversation): void {
    this.selectedId.set(conversation.id);
    this.draft = '';
    this.state.markAsRead(conversation.id);
  }

  closeConversation(): void {
    this.selectedId.set(null);
  }

  unreadCount(conversation: Conversation): number {
    return this.state.unreadCount(conversation);
  }

  otherParticipants(conversation: Conversation): MessageUser[] {
    return this.state.otherParticipants(conversation);
  }

  participantNames(conversation: Conversation): string {
    return this.otherParticipants(conversation).map(u => u.name).join(', ');
  }

  /** Avatar shown in the list: the other person for 1:1 chats, a group icon otherwise. */
  isGroup(conversation: Conversation): boolean {
    return this.otherParticipants(conversation).length > 1;
  }

  hasClient(conversation: Conversation): boolean {
    return this.otherParticipants(conversation).some(u => u.role === MessageRoles.Client);
  }

  lastMessagePreview(conversation: Conversation): string {
    const last = conversation.messages.at(-1);
    if (!last) return '';
    const prefix = last.senderId === this.currentUserId() ? $localize`:@@audit.message.youPrefix:You: ` : '';
    return this.truncate(prefix + last.text, MESSAGE_PREVIEW_LENGTH);
  }

  // ── Thread ─────────────────────────────────────────────────────────────────
  sender(message: ChatMessage): MessageUser | undefined {
    return this.state.getUser(message.senderId);
  }

  isMine(message: ChatMessage): boolean {
    return message.senderId === this.currentUserId();
  }

  /** Show the sender name only on the first of a run of messages from the same person. */
  showSenderName(messages: ChatMessage[], index: number): boolean {
    return !this.isMine(messages[index]) && (index === 0 || messages[index - 1].senderId !== messages[index].senderId);
  }

  /** Show a date separator before the first message of each day. */
  showDateSeparator(messages: ChatMessage[], index: number): boolean {
    return index === 0 || messages[index - 1].sentAt.slice(0, 10) !== messages[index].sentAt.slice(0, 10);
  }

  onComposerKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  send(): void {
    const conversation = this.selectedConversation();
    if (!conversation || !this.draft.trim()) return;
    this.state.sendMessage(conversation.id, this.draft);
    this.draft = '';
  }

  // ── New conversation ───────────────────────────────────────────────────────
  openNewDialog(): void {
    this.newSubject = '';
    this.newAuditRef = '';
    this.newParticipantIds = [];
    this.newMessage = '';
    this.showNewDialog = true;
  }

  get canCreate(): boolean {
    return !!this.newSubject.trim() && this.newParticipantIds.length > 0 && !!this.newMessage.trim();
  }

  createConversation(): void {
    if (!this.canCreate) return;
    const id = this.state.createConversation(this.newSubject, this.newParticipantIds, this.newMessage, this.newAuditRef);
    this.showNewDialog = false;
    this.activeFilter.set(MessageFilters.All);
    this.searchQuery.set('');
    this.selectedId.set(id);
  }

  // ── Delete ─────────────────────────────────────────────────────────────────
  openConfirm(conversation: Conversation): void {
    this.confirmTarget = { id: conversation.id, name: conversation.subject };
    this.showConfirmDialog = true;
  }

  closeConfirm(): void {
    this.showConfirmDialog = false;
    this.confirmTarget = null;
  }

  confirmDelete(): void {
    if (!this.confirmTarget) return;
    if (this.selectedId() === this.confirmTarget.id) this.selectedId.set(null);
    this.state.remove(this.confirmTarget.id);
    this.closeConfirm();
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  roleLabel(role: MessageRole): string {
    return this.roleLabels[role];
  }

  initials(name: string): string {
    return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  truncate(text: string, max: number): string {
    return text.length > max ? text.substring(0, max) + MESSAGE_TRUNCATE_SUFFIX : text;
  }

  private scrollToBottom(): void {
    const el = this.threadEl()?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }
}
