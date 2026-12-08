import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { DRAWER_DATA, DrawerRef } from '../../../../../shared/components/right-drawer-host/helper/drawer-ref';

import { FileDownloadService } from '@/app/shared/services/file-download.service';
import { RiskLevel, WorkingPaper, WorkingPaperFile, WorkingPaperStatus, WorkingPaperType } from '../list/working-papers-list.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { CLIENT_MODE } from '@/app/core/config/client-mode';
import { CompanyDataService } from '@/app/shared/components/services/company-data.service';
import { WORKING_PAPER_FILE_SIZE_BASE, WORKING_PAPER_FILE_SIZE_UNITS } from '../constants/working-papers.constants';
import {
  AUDIT_ASSERTION_LABELS,
  RISK_LEVEL_LABELS,
  WORKING_PAPER_FILE_ICON_DEFAULT,
  WORKING_PAPER_FILE_ICONS,
  WORKING_PAPER_STATUS_LABELS,
  WORKING_PAPER_TYPE_LABELS,
} from '../constants/working-papers-labels.constants';
import { WORKING_PAPER_EMPTY_VALUE, WORKING_PAPER_FILE_LABELS, workingPaperFilesAttachedLabel, workingPaperFilesSizeLabel } from '../constants/working-papers-messages.constants';

export interface WorkingPaperDetailDrawerData {
  workingPaper: WorkingPaper;
}

@Component({
  selector: 'app-working-papers-profile',
  standalone: true,
  imports: [CommonModule, ButtonModule, TooltipModule, DrawIconComponent],
  templateUrl: './working-papers-profile.component.html',
  styleUrl: './working-papers-profile.component.scss',
})
export class WorkingPapersProfileComponent {
  private readonly drawerRef  = inject(DrawerRef);
  private readonly downloader = inject(FileDownloadService);
  private readonly clientMode = inject(CLIENT_MODE);
  private readonly companyService = inject(CompanyDataService);
  readonly wp = (inject(DRAWER_DATA, { optional: true }) as WorkingPaperDetailDrawerData).workingPaper;

  readonly clickToDownloadLabel = WORKING_PAPER_FILE_LABELS.ClickToDownload;

  readonly filesAttachedLabel = workingPaperFilesAttachedLabel;

  filesSizeLabel(count: number, totalSize: number): string {
    return workingPaperFilesSizeLabel(count, this.formatFileSize(totalSize));
  }

  /** Company/Branch/Department are only shown for internal-audit clients. */
  get isInternalAudit(): boolean {
    return this.clientMode === 'internal-audit';
  }

  /**
   * In internal-audit mode there's always exactly one company (the org
   * auditing itself), seeded from company-static-indi-org.data.ts via
   * CompanyDataService — so the name is read from there rather than from
   * wp.company.
   */
  get companyName(): string {
    if (this.isInternalAudit) {
      return this.companyService.all[0]?.companyName ?? this.wp.company ?? WORKING_PAPER_EMPTY_VALUE;
    }
    return this.wp.company ?? WORKING_PAPER_EMPTY_VALUE;
  }

  onClose(): void { this.drawerRef.close(null); }

  formatFileSize(bytes: number): string {
    if (!bytes) return `0 ${WORKING_PAPER_FILE_SIZE_UNITS[0]}`;
    const k = WORKING_PAPER_FILE_SIZE_BASE;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${WORKING_PAPER_FILE_SIZE_UNITS[i]}`;
  }

  fileIcon(name: string): string {
    const ext = name.split('.').pop()?.toLowerCase() ?? '';
    return WORKING_PAPER_FILE_ICONS[ext] ?? WORKING_PAPER_FILE_ICON_DEFAULT;
  }

  get totalSize(): number {
    return this.wp.files.reduce((sum, f) => sum + f.size, 0);
  }

  downloadFile(f: WorkingPaperFile): void {
    const source = f.file ?? f.url;
    if (source) this.downloader.download(source, f.name);
  }

  canDownload(f: WorkingPaperFile): boolean {
    return !!(f.url || f.file);
  }

  /* ── Label maps ── */
  typeLabel(t: WorkingPaperType): string {
    return WORKING_PAPER_TYPE_LABELS[t] ?? t;
  }

  statusLabel(s: WorkingPaperStatus): string {
    return WORKING_PAPER_STATUS_LABELS[s] ?? s;
  }

  riskLabel(r: RiskLevel): string {
    return RISK_LEVEL_LABELS[r] ?? r;
  }

  assertionLabel(assertion: string): string {
    return AUDIT_ASSERTION_LABELS[assertion] ?? assertion;
  }
}