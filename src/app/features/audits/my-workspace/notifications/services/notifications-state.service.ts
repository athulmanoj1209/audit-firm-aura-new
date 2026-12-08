import { computed, Injectable, signal } from '@angular/core';
import { NOTIFICATION_DEFAULT_USER_ROLE, type NotificationPortalRole } from '../constants/notifications.constants';
import { MOCK_NOTIFICATIONS, type NotificationItem } from '../data/notifications.mock';

/**
 * Shared notification state used by the Notifications page and the topbar bell badge.
 * Backed by mock data for now — swap the seed/mutations for API calls once the backend is ready.
 */
@Injectable({ providedIn: 'root' })
export class NotificationsStateService {
  // Hardcoded for now — replace with the logged-in user's actual portal role from the auth/session service.
  readonly userRole = signal<NotificationPortalRole>(NOTIFICATION_DEFAULT_USER_ROLE);

  private readonly _notifications = signal<NotificationItem[]>(MOCK_NOTIFICATIONS);
  private readonly _readIds = signal<ReadonlySet<number>>(new Set());

  readonly notifications = this._notifications.asReadonly();

  /** Notifications visible to the current portal role. */
  readonly visibleNotifications = computed(() =>
    this._notifications().filter(n => n.audience === this.userRole())
  );

  readonly unreadCount = computed(() => {
    const read = this._readIds();
    return this.visibleNotifications().filter(n => !read.has(n.id)).length;
  });

  isRead(id: number): boolean {
    return this._readIds().has(id);
  }

  markAsRead(id: number): void {
    if (this._readIds().has(id)) return;
    this._readIds.update(ids => new Set(ids).add(id));
  }

  remove(id: number): void {
    this._notifications.update(list => list.filter(n => n.id !== id));
  }
}
