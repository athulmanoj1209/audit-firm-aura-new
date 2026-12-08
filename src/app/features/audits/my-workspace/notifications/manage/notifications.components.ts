import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { ConfirmActionDialogComponent } from '@/app/shared/components/confirm-action-dialog/com/confirm-action-dialog.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';
import {
  NotificationSenderTypes,
  NotificationViewModes,
  type NotificationPortalRole,
  type NotificationViewMode,
  NOTIFICATION_DELETE_ACTION,
  NOTIFICATION_MESSAGE_PREVIEW_LENGTH,
  NOTIFICATION_PAGE_SIZE,
  NOTIFICATION_PAGE_SIZE_OPTIONS,
  NOTIFICATION_TRUNCATE_SUFFIX,
  NOTIFICATION_VIEW_DIALOG_WIDTH,
} from '../constants/notifications.constants';
import {
  NOTIFICATION_PORTAL_VIEW_LABELS,
  NOTIFICATION_SENDER_ROLE_LABELS,
  NOTIFICATION_SYSTEM_BADGE_LABEL,
} from '../constants/notifications-labels.constants';
import {
  NOTIFICATION_EMPTY_STATE,
  NOTIFICATION_SEARCH_PLACEHOLDER,
} from '../constants/notifications-messages.constants';
import { type NotificationItem } from '../data/notifications.mock';
import { NotificationsStateService } from '../services/notifications-state.service';

// Re-exported so existing imports from this file keep working.
export { MOCK_NOTIFICATIONS, type NotificationItem } from '../data/notifications.mock';

export type PortalRole = NotificationPortalRole;

@Component({
  selector: 'app-notifications',
  imports: [CommonModule, FormsModule, InputTextModule, ButtonModule, TableModule, TooltipModule, DialogModule, TagModule, ConfirmActionDialogComponent, DrawIconComponent, BackButtonComponent],
  templateUrl: './notifications.components.html',
  styleUrl: './notifications.components.scss',
})
export class Notifications {
  private readonly notificationsState = inject(NotificationsStateService);

  // ── Role simulation ────────────────────────────────────────────────────────
  // Role is held in NotificationsStateService (hardcoded there for now) so the topbar unread badge matches this page.
  // 'client' shows notifications sent by Department Heads, 'auditor' shows notifications sent by Audit Heads.
  get userRole(): PortalRole {
    return this.notificationsState.userRole();
  }

  viewMode: NotificationViewMode = NotificationViewModes.List;
  searchQuery = '';
  pageSize = NOTIFICATION_PAGE_SIZE;

  // Exposed for the template.
  readonly NotificationViewModes   = NotificationViewModes;
  readonly NotificationSenderTypes = NotificationSenderTypes;
  readonly pageSizeOptions         = NOTIFICATION_PAGE_SIZE_OPTIONS;
  readonly previewLength           = NOTIFICATION_MESSAGE_PREVIEW_LENGTH;
  readonly viewDialogWidth         = NOTIFICATION_VIEW_DIALOG_WIDTH;
  readonly deleteAction            = NOTIFICATION_DELETE_ACTION;
  readonly portalViewLabels        = NOTIFICATION_PORTAL_VIEW_LABELS;
  readonly systemBadgeLabel        = NOTIFICATION_SYSTEM_BADGE_LABEL;
  readonly emptyState              = NOTIFICATION_EMPTY_STATE;
  readonly searchPlaceholder       = NOTIFICATION_SEARCH_PLACEHOLDER;

  showViewDialog = false;
  viewingItem: NotificationItem | null = null;

  showConfirmDialog = false;
  confirmTarget: { id: number; name: string } | null = null;

  isRead(id: number): boolean {
    return this.notificationsState.isRead(id);
  }

  senderRoleLabel(role: NotificationItem['senderRole']): string {
    return role ? NOTIFICATION_SENDER_ROLE_LABELS[role] ?? role : '';
  }

  get filteredNotifications(): NotificationItem[] {
    const q = this.searchQuery.toLowerCase().trim();
    const list = this.notificationsState.visibleNotifications()
      .filter(n => !q ||
        n.subject.toLowerCase().includes(q) ||
        n.sender.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q)
      );
    return list.sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  }

  truncate(text: string, max: number): string {
    return text && text.length > max ? text.substring(0, max) + NOTIFICATION_TRUNCATE_SUFFIX : (text || '');
  }

  initials(sender: string): string {
    return sender.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  viewNotification(item: NotificationItem): void {
    this.viewingItem = item;
    this.showViewDialog = true;
    this.notificationsState.markAsRead(item.id);
  }

  openConfirm(item: NotificationItem): void {
    this.confirmTarget = { id: item.id, name: item.subject };
    this.showConfirmDialog = true;
  }

  closeConfirm(): void {
    this.showConfirmDialog = false;
    this.confirmTarget = null;
  }

  confirmDelete(): void {
    if (!this.confirmTarget) return;
    this.notificationsState.remove(this.confirmTarget.id);
    this.closeConfirm();
  }
}
