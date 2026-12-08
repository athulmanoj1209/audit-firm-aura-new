import { isBackendUnavailable } from '@/app/core/interceptors/error.interceptor';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonModule } from 'primeng/button';

import { DrawerRef, DRAWER_DATA } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { ConfirmDialogService } from '@/app/shared/components/confirm-action-dialog/services/confirm-dialog.service';
import { FileDownloadService } from '@/app/shared/services/file-download.service';
import type { AuditReportEntry } from '@/app/features/audits/audit-report/final-report/models/final-report-list.model';
import type { AuditType, ReportPeriod, ReportStatus } from '@/app/features/audits/audit-report/final-report/models/final-report-static-data.model';
import {
  REPORT_EMPTY_LABEL,
  REPORT_PROFILE_COMPANY_COLORS,
  REPORT_PROFILE_COMPANY_LABELS,
} from '@/app/features/audits/audit-report/report-template/constants/report-template-labels.constants';
import {
  FINAL_REPORT_DEFAULT_COMPANY_COLOR,
  FINAL_REPORT_DEFAULT_FILE_NAME,
  FINAL_REPORT_FILE_EXTENSION,
  FINAL_REPORT_SAMPLE_REPORT_FILE_URL,
  MONTH_SHORT_NAMES,
  MS_PER_DAY,
  PERIOD_ZONE_PREFIXES,
} from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';
import {
  AUDIT_TYPE_LABELS,
  REPORT_PERIOD_LABELS,
  REPORT_STATUS_DEFAULT_SEVERITY,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_SEVERITY,
  monthPeriodZoneLabel,
  type ReportStatusSeverity,
} from '@/app/features/audits/audit-report/final-report/constants/final-report-labels.constants';
import { ToastService } from '@/app/shared/components/toast/services/toast.service';
import { environment } from '@/app/environments/environment';
import { IS_DATABASE_REPORT_SOURCE } from '@/app/features/audits/audit-report/shared/report-data-source';
import { ReportListService } from '@/app/features/audits/audit-report/shared/services/report-list.service';
import type { PublishReportDrawerData, PublishReportResult } from '../models/publish-report.model';
import {
  PUBLISH_NOTES_MAX_LENGTH,
  PUBLISH_REPORT_CONFIRM,
  PUBLISH_REPORT_MESSAGES,
  PUBLISH_REPORT_NO_DATA,
  SIGN_OFF_NOTES_MAX_LENGTH,
} from '../constants/publish-report.constants';

/**
 * Drawer opened from the Sign-off and Publish list: shows the report's
 * profile, collects Sign-off Notes and Publish Notes (both required) and asks
 * for confirmation before signing off and publishing.
 * Closes with a PublishReportResult when confirmed, or null when dismissed.
 */
@Component({
  selector: 'app-publish-report',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TagModule, TooltipModule, ButtonModule, DrawIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './publish-report.component.html',
  // Reuses the Final Report profile drawer's look so both profiles stay consistent.
  styleUrls: [
    '../../final-report/profile/final-report-profile.component.scss',
    './publish-report.component.scss',
  ],
})
export class PublishReportComponent {
  private readonly drawerRef = inject<DrawerRef<PublishReportResult>>(DrawerRef);
  private readonly confirmSvc = inject(ConfirmDialogService);
  private readonly downloader = inject(FileDownloadService);
  private readonly reportList = inject(ReportListService);
  private readonly toast = inject(ToastService);
  protected readonly data = inject(DRAWER_DATA, { optional: true }) as PublishReportDrawerData | null;

  private readonly _report = signal<AuditReportEntry | null>(this.data?.report ?? null);
  readonly r = computed(() => this._report());

  readonly publishing = signal(false);

  private readonly notesInput = viewChild<ElementRef<HTMLTextAreaElement>>('notesInput');
  private readonly signOffNotesInput = viewChild<ElementRef<HTMLTextAreaElement>>('signOffNotesInput');

  readonly NOTES_MAX_LENGTH = PUBLISH_NOTES_MAX_LENGTH;
  readonly SIGN_OFF_NOTES_MAX_LENGTH = SIGN_OFF_NOTES_MAX_LENGTH;

  readonly notesCtrl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(PUBLISH_NOTES_MAX_LENGTH)],
  });

  readonly signOffNotesCtrl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(SIGN_OFF_NOTES_MAX_LENGTH)],
  });

  get signOffNotesInvalid(): boolean {
    return this.signOffNotesCtrl.invalid && (this.signOffNotesCtrl.dirty || this.signOffNotesCtrl.touched);
  }

  get signOffNotesError(): string | null {
    if (!this.signOffNotesInvalid) return null;
    if (this.signOffNotesCtrl.errors?.['maxlength']) return PUBLISH_REPORT_MESSAGES.SignOffNotesTooLong;
    return PUBLISH_REPORT_MESSAGES.SignOffNotesRequired;
  }

  readonly durationDays = computed<number | null>(() => {
    const report = this._report();
    if (!report) return null;
    const created = new Date(report.createdDate).getTime();
    const updated = new Date(report.updatedDate).getTime();
    if (isNaN(created) || isNaN(updated)) return null;
    return Math.max(0, Math.round((updated - created) / MS_PER_DAY));
  });

  get notesInvalid(): boolean {
    return this.notesCtrl.invalid && (this.notesCtrl.dirty || this.notesCtrl.touched);
  }

  get notesError(): string | null {
    if (!this.notesInvalid) return null;
    const errors = this.notesCtrl.errors;
    if (errors?.['maxlength']) return PUBLISH_REPORT_MESSAGES.NotesTooLong;
    return PUBLISH_REPORT_MESSAGES.NotesRequired;
  }

  onClose(): void {
    this.drawerRef.close(null);
  }

  async onPublish(): Promise<void> {
    const report = this.r();
    // Whitespace-only notes count as empty. Both notes are required.
    this.signOffNotesCtrl.setValue(this.signOffNotesCtrl.value.trim());
    this.signOffNotesCtrl.markAsTouched();
    this.notesCtrl.setValue(this.notesCtrl.value.trim());
    this.notesCtrl.markAsTouched();
    if (this.signOffNotesCtrl.invalid) {
      this.focusField(this.signOffNotesInput()?.nativeElement);
      return;
    }
    if (this.notesCtrl.invalid) {
      this.focusField(this.notesInput()?.nativeElement);
      return;
    }
    if (!report || this.publishing()) return;

    const ok = await this.confirmSvc.confirm({
      title: PUBLISH_REPORT_CONFIRM.Title,
      message: PUBLISH_REPORT_CONFIRM.Message(report.reportTitle),
      action: 'approve',
      confirmLabel: PUBLISH_REPORT_CONFIRM.ConfirmLabel,
    });
    if (!ok) return;

    this.publishing.set(true);
    const result: PublishReportResult = {
      reportId: report.id,
      publishNotes: this.notesCtrl.value,
      signOffNotes: this.signOffNotesCtrl.value,
    };

    // Static mode: the list applies the change itself on close.
    if (!IS_DATABASE_REPORT_SOURCE || report.backendReportId == null) {
      this.drawerRef.close(result);
      return;
    }

    // Database mode: POST /Audit/reports/{id}/publish with both notes (report
    // team lead only). On failure the drawer stays open with the notes, so the
    // user can retry.
    this.reportList.publish(report.backendReportId, result.publishNotes, result.signOffNotes).subscribe({
      next: () => this.drawerRef.close(result),
      error: (err) => {
        this.publishing.set(false);
        if (isBackendUnavailable(err)) return; // maintenance toast already shown
        this.toast.error(this.readError(err, PUBLISH_REPORT_MESSAGES.PublishFailed));
      },
    });
  }

  // The API answers errors as a plain string body (BadRequest / Conflict / 403).
  private readError(err: any, fallback: string): string {
    if (typeof err?.error === 'string' && err.error.trim()) return err.error;
    return err?.error?.errorMessage ?? err?.message ?? fallback;
  }

  /** Brings an invalid notes field (at the bottom of the drawer) into view and focuses it. */
  private focusField(el: HTMLTextAreaElement | undefined): void {
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus({ preventScroll: true });
  }

  /* ── Display helpers (same as the Final Report profile) ─────────────── */
  getCompanyLabel(id?: string): string {
    return REPORT_PROFILE_COMPANY_LABELS[id ?? ''] ?? (id ?? REPORT_EMPTY_LABEL);
  }

  getCompanyColor(id?: string): string {
    return REPORT_PROFILE_COMPANY_COLORS[id ?? ''] ?? FINAL_REPORT_DEFAULT_COMPANY_COLOR;
  }

  // Unknown values (database reports have no audit type / period - "_")
  // are shown as they are instead of blanks.
  auditTypeLabel(t?: AuditType): string {
    return t ? (AUDIT_TYPE_LABELS[t] ?? t) : REPORT_EMPTY_LABEL;
  }

  reportPeriodLabel(p?: ReportPeriod): string {
    return p ? (REPORT_PERIOD_LABELS[p] ?? p) : REPORT_EMPTY_LABEL;
  }

  statusLabel(s?: ReportStatus): string {
    return s ? (REPORT_STATUS_LABELS[s] ?? s) : REPORT_EMPTY_LABEL;
  }

  /** "Bob Smith (_)" reads oddly - the bracketed extra (role / code) is left out when there is none. */
  hasValue(role?: string): boolean {
    return !!role && role !== PUBLISH_REPORT_NO_DATA;
  }

  statusSeverity(s?: ReportStatus): ReportStatusSeverity {
    return s ? REPORT_STATUS_SEVERITY[s] : REPORT_STATUS_DEFAULT_SEVERITY;
  }

  periodZoneLabel(zone?: string): string {
    if (!zone) return '';
    if (zone.startsWith(PERIOD_ZONE_PREFIXES.Month)) {
      const idx = parseInt(zone.slice(1), 10) - 1;
      return MONTH_SHORT_NAMES[idx] ? monthPeriodZoneLabel(zone, MONTH_SHORT_NAMES[idx]) : zone;
    }
    return zone;
  }

  downloadReportFile(): void {
    const report = this.r();
    // Database reports: the real generated file (GET /Audit/generateReport/{id}).
    const dbFileUrl = IS_DATABASE_REPORT_SOURCE && report?.backendReportId != null
      ? `${environment.apiBaseUrl}/Audit/generateReport/${report.backendReportId}`
      : null;
    this.downloader.download(
      dbFileUrl || report?.generatedFileUrl || FINAL_REPORT_SAMPLE_REPORT_FILE_URL,
      `${report?.reportTitle || FINAL_REPORT_DEFAULT_FILE_NAME}${FINAL_REPORT_FILE_EXTENSION}`,
    );
  }
}
