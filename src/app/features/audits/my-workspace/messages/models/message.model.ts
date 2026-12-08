import type { MessageRole } from '../constants/messages.constants';

export interface MessageUser {
  id: number;
  name: string;
  role: MessageRole;
  /** Department (clients) or team (auditors). */
  department?: string;
}

export interface ChatMessage {
  id: number;
  senderId: number;
  text: string;
  /** ISO 8601 timestamp. */
  sentAt: string;
}

export interface Conversation {
  id: number;
  subject: string;
  /** Optional audit the conversation relates to. */
  auditRef?: string;
  /** User ids, including the current user. */
  participantIds: number[];
  messages: ChatMessage[];
  /** Id of the last message the current user has seen. */
  lastReadMessageId: number;
}
