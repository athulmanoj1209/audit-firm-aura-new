/* ── User-facing text for the messages module ───────────────────── */

export const MESSAGE_EMPTY_LIST = {
  Title: $localize`:@@audit.message.emptyList.title:No conversations found`,
  Hint: $localize`:@@audit.message.emptyList.hint:Start a new conversation or adjust your search.`,
} as const;

export const MESSAGE_NO_SELECTION = {
  Title: $localize`:@@audit.message.noSelection.title:Select a conversation`,
  Hint: $localize`:@@audit.message.noSelection.hint:Choose a conversation from the list or start a new one with auditors or clients.`,
} as const;

export const MESSAGE_SEARCH_PLACEHOLDER = $localize`:@@audit.message.searchPlaceholder:Search conversations…`;

export const MESSAGE_COMPOSER_PLACEHOLDER = $localize`:@@audit.message.composerPlaceholder:Type a message… (Enter to send, Shift+Enter for new line)`;

export const MESSAGE_PARTICIPANTS_PLACEHOLDER = $localize`:@@audit.message.participantsPlaceholder:Select auditors or clients`;

export const MESSAGE_SUBJECT_PLACEHOLDER = $localize`:@@audit.message.subjectPlaceholder:e.g. Q3 Finance Audit – document request`;
