import { Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { AvatarModule } from 'primeng/avatar';
import { TooltipModule } from 'primeng/tooltip';
import { BadgeModule } from 'primeng/badge';
import { DrawerRef, DRAWER_DATA } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { RfiDetail, RfiDetailDrawerData } from '@/app/features/admin/dashboard/models/dashboard-rfi.model';
import { DASHBOARD_PRIORITY_LABELS, DASHBOARD_RFI_DETAIL_STATUS_LABELS, DASHBOARD_RFI_SLA_LABELS } from '../../constants/dashboard-labels.constants';
import { DASHBOARD_RFI_DETAIL_STATUS_SEVERITY } from '../../constants/dashboard.constants';

@Component({
  selector: 'app-rfi-detail-drawer',
  imports: [NgClass, TagModule, ButtonModule, DividerModule, AvatarModule, TooltipModule, BadgeModule, DrawIconComponent],
  templateUrl: './rfi-detail-drawer.html',
  styleUrl: './rfi-detail-drawer.scss',
})
export class RfiDetailDrawer {
  private readonly drawerRef = inject(DrawerRef);
  protected readonly data = inject(DRAWER_DATA, { optional: true }) as RfiDetailDrawerData | null;

  rfi: RfiDetail | null = this.data?.rfi ?? null;

  close(): void {
    this.drawerRef.close(null);
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    return DASHBOARD_RFI_DETAIL_STATUS_SEVERITY[status] ?? 'secondary';
  }

  /** Coloured capsule class for the RFI status — matches the hero badge palette. */
  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      Overdue: 'badge--red',
      Escalated: 'badge--amber',
      Open: 'badge--blue',
      Closed: 'badge--green',
    };
    return map[status] ?? 'badge--blue';
  }

  /** Display text for the RFI status (lookups above stay keyed on the raw value). */
  statusText(status: RfiDetail['status']): string {
    return DASHBOARD_RFI_DETAIL_STATUS_LABELS[status] ?? status;
  }

  /** Display text for the priority. */
  priorityText(priority: RfiDetail['priority']): string {
    return DASHBOARD_PRIORITY_LABELS[priority] ?? priority;
  }

  /** Display text for the SLA outcome. */
  slaLabel(sla: RfiDetail['sla']): string {
    return DASHBOARD_RFI_SLA_LABELS[sla] ?? sla;
  }

  getPriorityChipClass(priority: string): string {
    return { High: 'chip--high', Medium: 'chip--medium', Low: 'chip--low' }[priority] ?? '';
  }

  /** Coloured stat-icon class for the priority tile. */
  getPriorityIconClass(priority: string): string {
    return { High: 'stat-ic--red', Medium: 'stat-ic--amber', Low: 'stat-ic--mint' }[priority] ?? 'stat-ic--blue';
  }

  getAvatarInitial(name: string): string {
    return name ? name[0].toUpperCase() : '?';
  }

  /** Up-to-two-letter initials for the avatars. */
  getInitials(name: string): string {
    if (!name) return '?';
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0].toUpperCase())
      .join('');
  }
}
