import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { DRAWER_DATA, DrawerRef } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import type { Evidence, EvidenceFile } from '../models/evidence.model';
import type { EvidenceType } from '../constants/evidence.constants';
import { FileDownloadService } from '@/app/shared/services/file-download.service';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { EVIDENCE_FILE_SIZE_BASE, EVIDENCE_FILE_SIZE_UNITS } from '../constants/evidence.constants';
import {
  EVIDENCE_FILE_ICON_DEFAULT,
  EVIDENCE_FILE_ICONS,
  EVIDENCE_TYPE_LABELS,
} from '../constants/evidence-labels.constants';
import {
  linkedObservationsForEvidence,
  type LinkedItem,
} from '@/app/features/audits/audit-execution/shared/evidence-observation-link.store';
import { EVIDENCE_CLICK_TO_DOWNLOAD_LABEL, fileCountLabel, filesAttachedLabel } from '../constants/evidence-messages.constants';

export interface EvidenceDetailDrawerData {
  evidence: Evidence;
}

@Component({
  selector: 'app-evidence-profile',
  standalone: true,
  imports: [CommonModule, ButtonModule, TooltipModule, DrawIconComponent],
  templateUrl: './evidence-profile.component.html',
  styleUrl: './evidence-profile.component.scss',
})
export class EvidenceProfileComponent {
  private readonly drawerRef   = inject(DrawerRef);
  private readonly downloader  = inject(FileDownloadService);
  readonly ev = (inject(DRAWER_DATA, { optional: true }) as EvidenceDetailDrawerData).evidence;
  /** Read from the shared link store so links made from either drawer show here. */
  readonly linkedObservations: LinkedItem[] = linkedObservationsForEvidence(this.ev.id);

  readonly clickToDownloadLabel = EVIDENCE_CLICK_TO_DOWNLOAD_LABEL;

  onClose(): void { this.drawerRef.close(null); }

  readonly filesAttachedLabel = filesAttachedLabel;
  readonly fileCountLabel = fileCountLabel;

  formatFileSize(bytes: number): string {
    if (!bytes) return `0 ${EVIDENCE_FILE_SIZE_UNITS[0]}`;
    const k = EVIDENCE_FILE_SIZE_BASE;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${EVIDENCE_FILE_SIZE_UNITS[i]}`;
  }

  fileIcon(name: string): string {
    const ext = name.split('.').pop()?.toLowerCase() ?? '';
    return EVIDENCE_FILE_ICONS[ext] ?? EVIDENCE_FILE_ICON_DEFAULT;
  }

  get totalSize(): number {
    return this.ev.files.reduce((sum, f) => sum + f.size, 0);
  }

  downloadFile(f: EvidenceFile): void {
    const source = f.file ?? f.url;
    if (source) this.downloader.download(source, f.name);
  }

  canDownload(f: EvidenceFile): boolean {
    return !!(f.url || f.file);
  }

  evidenceTypeLabel(type: EvidenceType): string {
    return EVIDENCE_TYPE_LABELS[type] ?? type;
  }
}