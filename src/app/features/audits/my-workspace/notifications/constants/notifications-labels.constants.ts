/* ── Display labels for notification values ──────────────────────────── */

import { NotificationPortalRoles, NotificationSenderRole, NotificationSenderRoles, type NotificationPortalRole } from './notifications.constants';

/** Badge next to the page title showing which portal is being viewed. */
export const NOTIFICATION_PORTAL_VIEW_LABELS: Record<NotificationPortalRole, string> = {
  [NotificationPortalRoles.Client]: $localize`:@@audit.notification.clientView:Client View`,
  [NotificationPortalRoles.Auditor]: $localize`:@@audit.notification.auditorView:Auditor View`,
};

export const NOTIFICATION_SENDER_ROLE_LABELS: Record<NotificationSenderRole, string> = {
  [NotificationSenderRoles.DepartmentHead]: $localize`:@@audit.notification.departmentHead:Department Head`,
  [NotificationSenderRoles.AuditHead]: $localize`:@@audit.notification.auditHead:Audit Head`,
};

/** Badge shown on system-generated notifications. */
export const NOTIFICATION_SYSTEM_BADGE_LABEL = $localize`:@@audit.notification.system:System`;
