import { Component, computed, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { DRAWER_DATA, DrawerRef } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import {
  FINDING_FILE_SIZE_BASE,
  FINDING_FILE_SIZE_UNITS,
  FINDING_INITIALS_WORD_COUNT,
  FindingStatus,
  type FindingSeverity,
} from '../constants/findings.constants';
import {
  FINDING_DOCUMENT_ICON_DEFAULT,
  FINDING_DOCUMENT_ICONS,
  FINDING_SEVERITY_LABELS,
  FINDING_STATUS_LABELS,
} from '../constants/findings-labels.constants';
import { FINDING_EMPTY_VALUE, findingDaysOverdueShortLabel, findingDownloadFileLabel, findingFilesSizeLabel } from '../constants/findings-messages.constants';
import { toSignal } from '@angular/core/rxjs-interop';
import { UserService } from '@/app/features/user/users/services/users.service';
import { ownerInitials, ownerTone } from '../utils/owner-display';

/** Fallback label for a value not in a label map: capitalise the first letter. */
const capitalise = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export interface FindingDocument {
  name: string;
  size: number;   // bytes
  url?: string;
}

export interface FindingProfileData {
  id: string;
  title: string;
  severity: FindingSeverity;
  status: string;
  division?: string;
  scope?: string;
  subscope?: string;
  taskId?: string;
  company?: string;
  subDivision?: string;
  risk?: string;
  dueDate?: Date;
  createdAt?: Date;
  createdBy?: string;
  owner: { fullName: string; avatarUrl?: string; id?: string };
  description?: string;
  raisedFrom?: 'evidence' | 'observation' | null;
  evidenceIds?: string[];
  observationIds?: string[];
  documents?: FindingDocument[];
  financialImpact?: number;
  isRepeated?: boolean;
  flaggedForEscalation?: boolean;
  daysOverdue?: number;
}

@Component({
  selector: 'app-findings-profile',
  standalone: true,
  imports: [CommonModule, DatePipe, ButtonModule, TooltipModule, DrawIconComponent],
  templateUrl: './findings-profile.component.html',
  styleUrls: ['./findings-profile.component.scss'],
})
export class FindingsProfileComponent {

  private readonly drawerRef = inject(DrawerRef) as DrawerRef<void, FindingProfileData>;

  /** Finding data injected by the drawer service */
  readonly f: FindingProfileData = inject(DRAWER_DATA) as FindingProfileData;

  private readonly users = toSignal(inject(UserService).getAll({ includeDeleted: true }), { initialValue: [] });
  readonly downloadFileLabel = findingDownloadFileLabel;
  readonly daysOverdueLabel = findingDaysOverdueShortLabel;

  /**
   * Owner / Responsible Person card data. The finding only stores
   * id + name, so designation / role / email are looked up from the user
   * directory by id when the owner is a known user.
   */
  readonly owner = computed(() => {
    const o = this.f.owner;
    const name = o?.fullName ?? '';
    const user = o?.id ? this.users().find(u => u.id === o.id) : undefined;
    return {
      name: name || FINDING_EMPTY_VALUE,
      initials: ownerInitials(name),
      tone: ownerTone(name),
      designation: user?.designation,
      role: user?.role,
      email: user?.email,
    };
  });

  /* ── Actions ────────────────────────────────────────────────── */
  close(): void { this.drawerRef.close(); }

  onDownload(doc: FindingDocument): void {
    if (doc.url) window.open(doc.url, '_blank');
  }

  /* ── Computed helpers ───────────────────────────────────────── */
  get totalFileSize(): number {
    return (this.f.documents ?? []).reduce((s, d) => s + d.size, 0);
  }

  filesSizeLabel(count: number, totalSize: number): string {
    return findingFilesSizeLabel(count, this.formatFileSize(totalSize));
  }

  severityLabel(severity: FindingSeverity): string {
    return FINDING_SEVERITY_LABELS[severity] ?? FINDING_EMPTY_VALUE;
  }

  statusLabel(status: string): string {
    return FINDING_STATUS_LABELS[status as FindingStatus] ?? status ?? FINDING_EMPTY_VALUE;
  }

  initials(name: string): string {
    return (name ?? '')
      .split(/\s+/)
      .map(p => p[0])
      .slice(0, FINDING_INITIALS_WORD_COUNT)
      .join('')
      .toUpperCase();
  }

  fileIcon(name: string): string {
    const ext = name.split('.').pop()?.toLowerCase() ?? '';
    return FINDING_DOCUMENT_ICONS[ext] ?? FINDING_DOCUMENT_ICON_DEFAULT;
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return `0 ${FINDING_FILE_SIZE_UNITS[0]}`;
    const k = FINDING_FILE_SIZE_BASE;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${FINDING_FILE_SIZE_UNITS[i]}`;
  }
}