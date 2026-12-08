/* ── User-facing text for the notifications module ───────────────────── */

export const NOTIFICATION_EMPTY_STATE = {
  Title: $localize`:@@audit.notification.noNotificationsFound:No notifications found`,
  Hint: $localize`:@@audit.notification.adjustSearchCriteria:Try adjusting your search criteria.`,
} as const;

export const NOTIFICATION_SEARCH_PLACEHOLDER = $localize`:@@audit.notification.searchPlaceholder:Search by subject, sender or message…`;
