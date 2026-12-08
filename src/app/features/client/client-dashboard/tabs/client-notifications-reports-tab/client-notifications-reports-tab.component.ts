import { Component, Input, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { FileDownloadService } from '@/app/shared/services/file-download.service';
import { REPORT_SAMPLE_REPORT_FILE_URL } from '@/app/features/audits/audit-report/report-template/constants/report-sample-files.constants';
import { AuditNotification, ReportItem, ReportItemStatus, ReportItemVariant } from '../../models/client-dashboard.model';
import { CLIENT_DASHBOARD_REPORT_STATUS_LABELS } from '../../constants/client-dashboard-labels.constants';
import { IS_DATABASE_REPORT_SOURCE } from '@/app/features/audits/audit-report/shared/report-data-source';

/** Same colours as the audit-report module's REPORT_STATUS_SEVERITY. */
const REPORT_STATUS_SEVERITY: Record<ReportItemStatus, 'success' | 'contrast'> = {
  final: 'success',
  published: 'contrast',
};

// Placeholder source for reports that have no generated file of their own (seed data) —
// same fallback the Download Reports page uses.
const SAMPLE_REPORT_FILE_URL = REPORT_SAMPLE_REPORT_FILE_URL;

@Component({
  selector: 'app-client-notifications-reports-tab',
  standalone: true,
  imports: [CommonModule, RouterLink, CardModule, TagModule, BadgeModule, ButtonModule, TooltipModule, DialogModule, DrawIconComponent],
  templateUrl: './client-notifications-reports-tab.component.html',
  styleUrls: ['./client-notifications-reports-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientNotificationsReportsTabComponent {
  @Input() notifications: AuditNotification[] = [];
  /** Final & Published reports only — filtered at the source by loadReportFiles(). */
  @Input() reports: ReportItem[] = [];
  /** Division the reports are scoped to; passed to Download Reports so it shows the same list. */
  @Input() divisionCode: string | null = null;

  readonly DESCRIPTION_TRUNCATE_LENGTH = 80;
  readonly statusLabels = CLIENT_DASHBOARD_REPORT_STATUS_LABELS;
  readonly statusSeverity = REPORT_STATUS_SEVERITY;

  readonly notifIcon: Record<string, string> = {
    danger: 'pi pi-exclamation-circle',
    warn: 'pi pi-exclamation-triangle',
    info: 'pi pi-info-circle',
    secondary: 'pi pi-check-circle',
  };

  // ── Notification modal ───────────────────────────────────────────────────
  notifDialogVisible = false;
  selectedNotif: AuditNotification | null = null;

  private readonly downloader = inject(FileDownloadService);

  get unreadCount(): number {
    return this.notifications.filter((n) => !n.read).length;
  }

  isTruncated(description: string): boolean {
    return description.length > this.DESCRIPTION_TRUNCATE_LENGTH;
  }

  truncate(description: string): string {
    return this.isTruncated(description)
      ? description.slice(0, this.DESCRIPTION_TRUNCATE_LENGTH).trimEnd() + '…'
      : description;
  }

  /** Marks the notification read (mutates the shared object, so the parent's unread
   *  badge updates too) and opens its detail dialog. */
  openNotif(notif: AuditNotification): void {
    notif.read = true;
    this.selectedNotif = notif;
    this.notifDialogVisible = true;
  }

  closeNotifDialog(): void {
    this.notifDialogVisible = false;
    this.selectedNotif = null;
  }

  /** Database mode (see report-data-source.ts) - used by the empty-state text. */
  readonly isDatabaseSource = IS_DATABASE_REPORT_SOURCE;

  /**
   * Mirrors the Download Reports page. Only Final reports offer the corrected variant.
   *  - 'auto'      → the auto-generated report: GET /Audit/generateReport/{id} in
   *                  database mode, the editor's file or the sample file in static mode
   *  - 'corrected' → database mode: GET /Audit/reports/{id}/corrected-report;
   *                  static mode: the in-memory upload, else the auto-generated file
   */
  downloadReport(report: ReportItem, variant: ReportItemVariant = 'auto'): void {
    if (variant === 'corrected') {
      if (IS_DATABASE_REPORT_SOURCE && report.correctedFileUrl) {
        this.downloader.download(report.correctedFileUrl, `${report.name} (corrected).docx`);
        return;
      }
      if (report.correctedFile) {
        this.downloader.download(report.correctedFile, report.correctedFile.name);
        return;
      }
    }
    const source = report.generatedFileUrl ?? SAMPLE_REPORT_FILE_URL;
    const filename = `${report.name}${variant === 'corrected' ? ' (corrected)' : ''}.docx`;
    this.downloader.download(source, filename);
  }
}
