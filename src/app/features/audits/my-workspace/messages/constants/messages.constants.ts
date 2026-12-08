/* ── Value sets ───────────────────────────────────────────────────────────
 * `as const` objects instead of TS `enum`s so the plain string literals used
 * in the seed data (messages.mock.ts) stay assignable to the model types.
 */

/** Role of a person taking part in a conversation. */
export const MessageRoles = {
  AuditHead: 'audit-head',
  Auditor: 'auditor',
  Client: 'client',
} as const;
export type MessageRole = typeof MessageRoles[keyof typeof MessageRoles];

/** Filter tabs above the conversation list. */
export const MessageFilters = {
  All: 'all',
  Unread: 'unread',
  Auditors: 'auditors',
  Clients: 'clients',
} as const;
export type MessageFilter = typeof MessageFilters[keyof typeof MessageFilters];

/* ── Configuration ────────────────────────────────────────────────────── */

/** Logged-in user simulated until it comes from the auth/session service. */
export const MESSAGE_CURRENT_USER_ID = 1;

/** Characters of the last message shown in the conversation list. */
export const MESSAGE_PREVIEW_LENGTH = 60;

export const MESSAGE_TRUNCATE_SUFFIX = '…';

export const MESSAGE_NEW_DIALOG_WIDTH = '520px';

export const MESSAGE_MAX_LENGTH = 2000;

/** Action passed to the shared confirm dialog when deleting a conversation. */
export const MESSAGE_DELETE_ACTION = 'Delete';
