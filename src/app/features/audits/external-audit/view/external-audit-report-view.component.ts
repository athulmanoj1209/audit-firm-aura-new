import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';

import { DrawerRef, DRAWER_DATA } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { FileDownloadService } from '@/app/shared/services/file-download.service';
import { REPORT_SAMPLE_REPORT_FILE_URL } from '@/app/features/audits/audit-report/report-template/constants/report-sample-files.constants';
import { REPORTS_LIST_COMPANY_LOOKUP } from '@/app/features/audits/audit-report/final-report/reports-lists-static-data';
import { FINAL_REPORT_DEFAULT_COMPANY_COLOR } from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';

import type { ExternalAuditReport, ExternalAuditReportViewDrawerData } from '../models/external-audit-report.model';
import {
  externalAuditOpinionLabel,
  externalAuditReportTypeLabel,
  externalAuditTypeLabel,
} from '../constants/external-audit.constants';
import { externalAuditCompanyLabel, externalAuditDivisionLabel } from '../shared/external-audit-reports.data';

/**
 * Read-only drawer opened from the External Audit Reports list ("View").
 * Same hero / stats / panels layout as the Generate Report profile drawer.
 */
@Component({
  selector: 'app-external-audit-report-view',
  standalone: true,
  imports: [CommonModule, TagModule, TooltipModule, DrawIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './external-audit-report-view.component.html',
  styleUrls: [
    '../../audit-report/final-report/profile/final-report-profile.component.scss',
    './external-audit-report-view.component.scss',
  ],
})
export class ExternalAuditReportViewComponent {
  private readonly drawerRef = inject(DrawerRef);
  private readonly downloader = inject(FileDownloadService);
  private readonly data = inject(DRAWER_DATA, { optional: true }) as ExternalAuditReportViewDrawerData | null;

  readonly report: ExternalAuditReport | null = this.data?.report ?? null;

  onClose(): void {
    this.drawerRef.close(null);
  }

  /**
   * Uploaded reports carry their own File; seed rows fall back to the sample report.
   * TODO: swap → this.externalAuditSvc.download(r.id) once the API is available.
   */
  download(r: ExternalAuditReport): void {
    this.downloader.download(r.file ?? REPORT_SAMPLE_REPORT_FILE_URL, r.fileName);
  }

  companyLabel(id: string): string {
    return externalAuditCompanyLabel(id);
  }

  companyColor(id: string): string {
    return REPORTS_LIST_COMPANY_LOOKUP.find(c => c.id === id)?.color ?? FINAL_REPORT_DEFAULT_COMPANY_COLOR;
  }

  divisionLabel(r: ExternalAuditReport): string {
    return externalAuditDivisionLabel(r.divisionId);
  }

  auditTypeLabel(r: ExternalAuditReport): string {
    return externalAuditTypeLabel(r.auditType);
  }

  auditOpinionLabel(r: ExternalAuditReport): string {
    return externalAuditOpinionLabel(r.auditOpinion);
  }

  reportTypeLabel(r: ExternalAuditReport): string {
    return externalAuditReportTypeLabel(r.reportPeriod);
  }

  fileExtension(r: ExternalAuditReport): string {
    return (r.fileName.split('.').pop() ?? '').toUpperCase();
  }

  fileSize(r: ExternalAuditReport): string | null {
    const bytes = r.file?.size;
    if (bytes == null) return null;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
