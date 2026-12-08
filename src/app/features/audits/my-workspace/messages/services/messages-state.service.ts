import { computed, Injectable, signal } from '@angular/core';
import { MESSAGE_CURRENT_USER_ID } from '../constants/messages.constants';
import { MOCK_MESSAGE_USERS, MOCK_CONVERSATIONS } from '../data/messages.mock';
import type { MessageUser, Conversation } from '../models/message.model';

/**
 * Shared conversation state for the Messages page (and, later, a topbar unread badge).
 * Backed by mock data for now — swap the seed/mutations for API calls (and a websocket/SignalR
 * subscription for incoming messages) once the backend is ready.
 */
@Injectable({ providedIn: 'root' })
export class MessagesStateService {
  // Hardcoded for now — replace with the logged-in user from the auth/session service.
  readonly currentUserId = signal<number>(MESSAGE_CURRENT_USER_ID);

  private readonly _users = signal<MessageUser[]>(MOCK_MESSAGE_USERS);
  private readonly _conversations = signal<Conversation[]>(MOCK_CONVERSATIONS);

  readonly users = this._users.asReadonly();

  readonly currentUser = computed(() => this.getUser(this.currentUserId()));

  /** Everyone except the current user — the people that can be added to a conversation. */
  readonly contacts = computed(() => this._users().filter(u => u.id !== this.currentUserId()));

  /** Conversations the current user takes part in, most recent activity first. */
  readonly conversations = computed(() =>
    this._conversations()
      .filter(c => c.participantIds.includes(this.currentUserId()))
      .sort((a, b) => this.lastActivity(b).localeCompare(this.lastActivity(a)))
  );

  readonly totalUnread = computed(() =>
    this.conversations().reduce((sum, c) => sum + this.unreadCount(c), 0)
  );

  getUser(id: number): MessageUser | undefined {
    return this._users().find(u => u.id === id);
  }

  /** Participants other than the current user. */
  otherParticipants(conversation: Conversation): MessageUser[] {
    return conversation.participantIds
      .filter(id => id !== this.currentUserId())
      .map(id => this.getUser(id))
      .filter((u): u is MessageUser => !!u);
  }

  unreadCount(conversation: Conversation): number {
    return conversation.messages.filter(
      m => m.id > conversation.lastReadMessageId && m.senderId !== this.currentUserId()
    ).length;
  }

  lastActivity(conversation: Conversation): string {
    return conversation.messages.at(-1)?.sentAt ?? '';
  }

  markAsRead(conversationId: number): void {
    this._conversations.update(list =>
      list.map(c => {
        const lastId = c.messages.at(-1)?.id ?? 0;
        return c.id === conversationId && c.lastReadMessageId !== lastId ? { ...c, lastReadMessageId: lastId } : c;
      })
    );
  }

  sendMessage(conversationId: number, text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;

    const id = this.nextMessageId();
    this._conversations.update(list =>
      list.map(c =>
        c.id === conversationId
          ? {
              ...c,
              lastReadMessageId: id,
              messages: [...c.messages, { id, senderId: this.currentUserId(), text: trimmed, sentAt: this.nowIso() }],
            }
          : c
      )
    );
  }

  /** Creates a conversation and returns its id. */
  createConversation(subject: string, participantIds: number[], firstMessage: string, auditRef?: string): number {
    const id = Math.max(0, ...this._conversations().map(c => c.id)) + 1;
    const messageId = this.nextMessageId();
    const text = firstMessage.trim();

    const conversation: Conversation = {
      id,
      subject: subject.trim(),
      auditRef: auditRef?.trim() || undefined,
      participantIds: [this.currentUserId(), ...participantIds.filter(p => p !== this.currentUserId())],
      lastReadMessageId: text ? messageId : 0,
      messages: text ? [{ id: messageId, senderId: this.currentUserId(), text, sentAt: this.nowIso() }] : [],
    };

    this._conversations.update(list => [conversation, ...list]);
    return id;
  }

  remove(conversationId: number): void {
    this._conversations.update(list => list.filter(c => c.id !== conversationId));
  }

  private nextMessageId(): number {
    return Math.max(0, ...this._conversations().flatMap(c => c.messages.map(m => m.id))) + 1;
  }

  /** Local time in the same `YYYY-MM-DDTHH:mm:ss` format as the seed data so sorting stays consistent. */
  private nowIso(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
}
