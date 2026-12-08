import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, OnDestroy, ViewChild, inject } from '@angular/core';
import {
  FormBuilder, FormGroup, Validators, ReactiveFormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Observable, Subject, takeUntil, of, finalize, map, catchError } from 'rxjs';

import { SelectModule } from 'primeng/select';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { DialogModule } from 'primeng/dialog';
import { SharedModule } from 'primeng/api';
import { TagModule } from 'primeng/tag';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';
import { ToastService } from '@/app/shared/components/toast/services/toast.service';
import { ReportStatuses } from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';
import {
  REPORT_STATUS_DEFAULT_SEVERITY,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_SEVERITY,
  type ReportStatusSeverity,
} from '@/app/features/audits/audit-report/final-report/constants/final-report-labels.constants';

const UPLOAD_REPORT_FINALISED = (name: string): string =>
  $localize`:@@audit.auditReport.reportUploadedFinal:"${name}:name:" uploaded and marked as Final.`;

const UPLOAD_FIELD_REQUIRED = $localize`:@@audit.auditReport.fieldRequired:This field is required.`;
const UPLOAD_FIELD_INVALID = $localize`:@@audit.auditReport.invalidValue:Invalid value.`;

const MONTH_NAMES_SHORT: readonly string[] = [
  $localize`:@@common.monthJanShort:Jan`,
  $localize`:@@common.monthFebShort:Feb`,
  $localize`:@@common.monthMarShort:Mar`,
  $localize`:@@common.monthAprShort:Apr`,
  $localize`:@@common.monthMayShort:May`,
  $localize`:@@common.monthJunShort:Jun`,
  $localize`:@@common.monthJulShort:Jul`,
  $localize`:@@common.monthAugShort:Aug`,
  $localize`:@@common.monthSepShort:Sep`,
  $localize`:@@common.monthOctShort:Oct`,
  $localize`:@@common.monthNovShort:Nov`,
  $localize`:@@common.monthDecShort:Dec`,
];

const MONTH_NAMES_LONG: readonly string[] = [
  $localize`:@@common.january:January`,
  $localize`:@@common.february:February`,
  $localize`:@@common.march:March`,
  $localize`:@@common.april:April`,
  $localize`:@@common.may:May`,
  $localize`:@@common.june:June`,
  $localize`:@@common.july:July`,
  $localize`:@@common.august:August`,
  $localize`:@@common.september:September`,
  $localize`:@@common.october:October`,
  $localize`:@@common.november:November`,
  $localize`:@@common.december:December`,
];

// TODO: swap the shared in-memory report list for a real service, e.g.:
// import { ReportUploadService } from '@/app/services/reports/report-upload.service';

import {
  REPORT_FILES_DEFAULT_COMPANY_ID,
  loadReportFiles,
  reportFileCompanyOptions,
  reportFileDivisions,
  reportFileYearOptions,
  type ReportFileDivision,
  type ReportFileItem,
  type ReportFileType,
} from '@/app/features/audits/audit-report/shared/report-files.data';
import { IS_DATABASE_REPORT_SOURCE } from '@/app/features/audits/audit-report/shared/report-data-source';
import {
  CORRECTED_REPORT_MAX_BYTES,
  CORRECTED_REPORT_MAX_MB,
  CORRECTED_REPORT_REMARKS_MAX_LENGTH,
  ReportListService,
} from '@/app/features/audits/audit-report/shared/services/report-list.service';
import { HttpErrorResponse } from '@angular/common/http';
import { DB_REPORT_NO_DATA, mapDbPublishedReport } from '@/app/features/audits/audit-report/shared/helpers/db-published-report.mapper';

// ── Types ───────────────────────────────────────────────────────────────────
export type UserRole = 'admin' | 'auditor';
export type ReportType = ReportFileType;

export interface SelectOption { label: string; value: number | string; }
export interface ReportTypeOption { label: string; value: ReportType; }
export interface PeriodOption { label: string; value: string; }
/** A month header with its weeks nested inside, used for the grouped weekly period select. */
export interface PeriodGroupOption { label: string; items: PeriodOption[]; }

/** Rows come from the same report list the Final Report page shows. */
export type ReportListItem = ReportFileItem;

@Component({
  selector: 'app-report-upload',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SelectModule, PaginatorModule, DialogModule, SharedModule, TagModule, BackButtonComponent],
  templateUrl: './upload-final-report-list.component.html',
  styleUrls: ['./upload-final-report-list.component.scss'],
})
export class ReportUploadComponent implements OnInit, OnDestroy {

  /** Set by the host/route/auth-guard. TODO: replace with this.auth.currentUser.role */
  @Input() userRole: UserRole = 'admin';

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  form!: FormGroup;
  uploadForm!: FormGroup;

  companyOptions: SelectOption[]    = reportFileCompanyOptions();
  divisionOptions: SelectOption[]   = [];
  yearOptions: SelectOption[]       = [];
  periodOptions: (PeriodOption | PeriodGroupOption)[] = [];

  reportTypeOptions: ReportTypeOption[] = [
    { label: $localize`:@@audit.auditReport.weekly:Weekly`, value: 'weekly' },
    { label: $localize`:@@audit.auditReport.monthly:Monthly`, value: 'monthly' },
    { label: $localize`:@@audit.auditReport.quarterly:Quarterly`, value: 'quarterly' },
    { label: $localize`:@@audit.auditReport.halfYearly:Half Yearly`, value: 'half_yearly' },
    { label: $localize`:@@audit.auditReport.yearly:Yearly`, value: 'yearly' },
  ];

  /** Full report list, loaded once on init. Filters only narrow this down client-side. */
  allReports: ReportListItem[] = [];
  filteredReports: ReportListItem[] = [];
  pagedReports: ReportListItem[] = [];
  loadingReports = false;

  first = 0;
  rows = 10;
  rowsPerPageOptions = [5, 10, 20];

  // ── Upload modal state ──────────────────────────────────────────────────
  uploadModalVisible = false;
  uploading = false;
  isDragging = false;
  selectedReportForUpload: ReportListItem | null = null;
  selectedFileName: string | null = null;

  // TODO: replace with the auditor's actual company/scope from AuthService
  private readonly auditorCompanyId: string = REPORT_FILES_DEFAULT_COMPANY_ID;

  private allDivisions: ReportFileDivision[] = reportFileDivisions();

  private destroy$ = new Subject<void>();

  readonly clickToClearLabel = $localize`:@@audit.auditReport.clickToClear:Click to clear`;
  readonly uploadLabel = $localize`:@@common.upload:Upload`;
  readonly alreadyUploadedLabel = $localize`:@@audit.auditReport.correctedReportAlreadyUploaded:Corrected report already uploaded`;

  readonly maxFileMb = CORRECTED_REPORT_MAX_MB;
  readonly remarksMaxLength = CORRECTED_REPORT_REMARKS_MAX_LENGTH;
  /** Set when the chosen file is not a .docx or is over the size limit. */
  fileError: string | null = null;

  private readonly reportList = inject(ReportListService);
  // The app is zoneless: plain fields changed inside HTTP callbacks are not
  // rendered until something marks the view for check.
  private readonly cdr = inject(ChangeDetectorRef);

  /**
   * Database mode: the Published / Final reports the logged-in auditor leads
   * (GET /Audit/reports/published?leadOnly=true). Uploading the corrected
   * .docx (POST /Audit/reports/{id}/corrected-report) moves a report from
   * Published to Final. The Reports table has no company / division /
   * period, so the filters are hidden.
   */
  readonly isDatabaseSource = IS_DATABASE_REPORT_SOURCE;

  constructor(private fb: FormBuilder, private toast: ToastService) {}

  // ── Derived flags ─────────────────────────────────────────────────────────
  get isAdmin(): boolean { return this.userRole === 'admin'; }

  get selectedReportType(): ReportType | null { return this.form?.get('reportType')?.value ?? null; }

  get periodZoneVisible(): boolean {
    return !!this.selectedReportType && this.selectedReportType !== 'yearly';
  }

  get hasResults(): boolean { return this.filteredReports.length > 0; }

  // ── Lifecycle ─────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.yearOptions = this.buildYearOptions();

    // All filter fields are optional — every one of them just narrows the
    // already-loaded report list, none of them gate whether it loads.
    this.form = this.fb.group({
      company:    [null],
      division:   [null],
      reportType: [null],
      year:       [null],
      periodZone: [null],
    });

    this.uploadForm = this.fb.group({
      file:    [null, Validators.required],
      remarks: ['', [Validators.required, Validators.maxLength(CORRECTED_REPORT_REMARKS_MAX_LENGTH)]],
    });

    this.divisionOptions = this.divisionOptionsFor(this.isAdmin ? null : this.auditorCompanyId);

    if (this.isAdmin) {
      this.form.get('company')!.valueChanges.pipe(takeUntil(this.destroy$))
        .subscribe((id: number | string | null) => {
          this.divisionOptions = this.divisionOptionsFor(id);
          // Drop the chosen division if it doesn't belong to the newly selected company.
          const divisionCtrl = this.form.get('division')!;
          if (id && divisionCtrl.value != null &&
              !this.allDivisions.some(b => b.id === divisionCtrl.value && b.companyId === id)) {
            divisionCtrl.setValue(null, { emitEvent: false });
          }
          this.applyFilters();
        });
    }

    this.form.get('division')!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe(() => this.applyFilters());

    this.form.get('reportType')!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((type: ReportType | null) => {
        this.periodOptions = type ? this.buildPeriodOptions(type, this.form.get('year')!.value) : [];
        this.form.get('periodZone')!.setValue(null, { emitEvent: false });
        this.applyFilters();
      });

    this.form.get('year')!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((year: number | null) => {
        const type: ReportType | null = this.form.get('reportType')!.value;
        if (type) { this.periodOptions = this.buildPeriodOptions(type, year); }
        this.applyFilters();
      });

    this.form.get('periodZone')!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe(() => this.applyFilters());

    this.loadAllReports();
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  // ── Report type / period zone ────────────────────────────────────────────
  /** Pills act as a toggleable filter — clicking the active one clears it back to "all". */
  selectReportType(type: ReportType): void {
    const ctrl = this.form.get('reportType')!;
    ctrl.setValue(ctrl.value === type ? null : type);
    ctrl.markAsTouched();
  }

  private buildPeriodOptions(type: ReportType, year: number | null): (PeriodOption | PeriodGroupOption)[] {
    switch (type) {
      case 'weekly':
        return this.buildWeeklyGroups(year ?? new Date().getFullYear());
      case 'monthly':
        return MONTH_NAMES_SHORT.map((m, i) => ({ label: `M${i + 1} · ${m}`, value: `M${i + 1}` }));
      case 'quarterly':
        return ['Q1', 'Q2', 'Q3', 'Q4'].map(q => ({ label: q, value: q }));
      case 'half_yearly':
        return ['H1', 'H2'].map(h => ({ label: h, value: h }));
      default:
        return [];
    }
  }

  /** Builds W1, W2, ... grouped under their month, e.g. January → [W1 (Jan 1 - Jan 7), W2 (Jan 8 - Jan 14), ...]. */
  private buildWeeklyGroups(year: number): PeriodGroupOption[] {
    const groups: PeriodGroupOption[] = MONTH_NAMES_LONG.map(label => ({ label, items: [] }));

    const yearEnd = new Date(year, 11, 31);
    const cursor = new Date(year, 0, 1);
    let weekNum = 1;

    while (cursor.getFullYear() === year) {
      const weekStart = new Date(cursor);
      const weekEnd = new Date(cursor);
      weekEnd.setDate(weekEnd.getDate() + 6);
      const clampedEnd = weekEnd > yearEnd ? yearEnd : weekEnd;

      groups[weekStart.getMonth()].items.push({
        label: `W${weekNum} (${this.formatShortDate(weekStart)} - ${this.formatShortDate(clampedEnd)})`,
        value: `W${weekNum}`,
      });

      cursor.setDate(cursor.getDate() + 7);
      weekNum++;
    }

    return groups.filter(g => g.items.length > 0);
  }

  private formatShortDate(d: Date): string {
    return `${MONTH_NAMES_SHORT[d.getMonth()]} ${d.getDate()}`;
  }

  private buildYearOptions(): SelectOption[] {
    return reportFileYearOptions();
  }

  // ── Report list ───────────────────────────────────────────────────────────
  private divisionOptionsFor(companyId: number | string | null): SelectOption[] {
    const divisions = companyId == null
      ? this.allDivisions
      : this.allDivisions.filter(b => b.companyId === companyId);
    return divisions.map(b => ({ label: b.name, value: b.id }));
  }

  /** Loads the full report list once. Filters never re-fetch — they only narrow this down. */
  private loadAllReports(): void {
    this.loadingReports = true;
    // Database mode: only the Published reports the logged-in auditor leads.
    // Static mode: the same report list the Final Report page shows, so
    // reports generated/added there are available here straight away.
    const source$: Observable<ReportListItem[]> = this.isDatabaseSource
      ? this.reportList.getPublishedReports(true).pipe(
          map(items => items.map(mapDbPublishedReport)),
          catchError(err => {
            console.error('Failed to load published reports', err);
            return of([]);
          }),
        )
      : of(loadReportFiles(this.isAdmin ? null : this.auditorCompanyId));

    source$
      .pipe(
        finalize(() => {
          this.loadingReports = false;
          this.cdr.markForCheck();
        }),
        takeUntil(this.destroy$),
      )
      .subscribe(list => {
        this.allReports = list;
        this.applyFilters();
      });
  }

  /** Applies every currently-set filter to the full list — none of them trigger a reload. */
  private applyFilters(): void {
    // Database reports have no company / division / period - nothing to filter on.
    if (this.isDatabaseSource) {
      this.filteredReports = this.allReports;
      this.first = 0;
      this.updatePagedReports();
      return;
    }

    const companyId = this.form.get('company')?.value ?? null;
    const divisionId = this.form.get('division')!.value;
    const reportType: ReportType | null = this.form.get('reportType')!.value;
    const year = this.form.get('year')!.value;
    const periodZone = this.form.get('periodZone')!.value;

    this.filteredReports = this.allReports.filter(r =>
      (companyId == null || r.companyId === companyId) &&
      (divisionId == null || r.divisionId === divisionId) &&
      (reportType == null || r.reportType === reportType) &&
      (year == null || r.year === year) &&
      (periodZone == null || r.period === periodZone)
    );

    this.first = 0;
    this.updatePagedReports();
  }

  onPageChange(event: PaginatorState): void {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? this.rows;
    this.updatePagedReports();
  }

  private updatePagedReports(): void {
    this.pagedReports = this.filteredReports.slice(this.first, this.first + this.rows);
  }

  reportTypeLabel(type: ReportType): string {
    return this.reportTypeOptions.find(o => o.value === type)?.label ?? type;
  }

  statusLabel(report: ReportListItem): string {
    return REPORT_STATUS_LABELS[report.source.status] ?? report.source.status;
  }

  statusSeverity(report: ReportListItem): ReportStatusSeverity {
    return REPORT_STATUS_SEVERITY[report.source.status] ?? REPORT_STATUS_DEFAULT_SEVERITY;
  }

  periodLabel(report: ReportListItem): string {
    if (this.isDatabaseSource) return DB_REPORT_NO_DATA;
    return report.period ? `${report.period} ${report.year}` : `${report.year}`;
  }

  // ── Upload modal ──────────────────────────────────────────────────────────
  /** One corrected report per report: only Published reports can be uploaded against. */
  canUpload(report: ReportListItem): boolean {
    return report.source.status === ReportStatuses.Published;
  }

  openUploadModal(report: ReportListItem): void {
    if (!this.canUpload(report)) return;
    this.selectedReportForUpload = report;
    this.selectedFileName = null;
    this.fileError = null;
    this.isDragging = false;
    this.uploadForm.reset({ file: null, remarks: '' });
    this.uploadModalVisible = true;
  }

  closeUploadModal(): void {
    this.uploadModalVisible = false;
    this.selectedReportForUpload = null;
  }

  triggerFileBrowse(): void {
    this.fileInputRef?.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.setFile(file);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files?.[0] ?? null;
    this.setFile(file);
  }

  /** Only a .docx of at most 25 MB is accepted (the server checks the same). */
  private setFile(file: File | null): void {
    this.fileError = null;
    if (file && !file.name.toLowerCase().endsWith('.docx')) {
      this.fileError = $localize`:@@audit.auditReport.onlyDocx:Only .docx files can be uploaded.`;
      file = null;
    } else if (file && file.size > CORRECTED_REPORT_MAX_BYTES) {
      this.fileError = $localize`:@@audit.auditReport.fileTooLarge:The file cannot exceed ${CORRECTED_REPORT_MAX_MB}:max: MB.`;
      file = null;
    }
    this.uploadForm.patchValue({ file });
    this.uploadForm.get('file')!.markAsTouched();
    this.selectedFileName = file?.name ?? null;
    // Allow picking the same file again after an error.
    if (this.fileInputRef?.nativeElement) this.fileInputRef.nativeElement.value = '';
  }

  submitUpload(): void {
    this.uploadForm.markAllAsTouched();
    if (this.uploadForm.invalid || !this.selectedReportForUpload) return;

    const { file, remarks } = this.uploadForm.value as { file: File; remarks: string };

    if (this.isDatabaseSource) {
      this.submitDatabaseUpload(this.selectedReportForUpload, file, remarks.trim());
      return;
    }

    this.uploading = true;
    // Static mode: kept in memory on the shared Final Report entry.
    of(void 0).pipe(finalize(() => (this.uploading = false)))
      .subscribe(() => {
        const report = this.selectedReportForUpload;
        if (report) {
          const now = new Date();
          report.lastUpdated = now;
          // Persist on the shared Final Report entry so Download Reports'
          // "corrected" action serves this file and every report list
          // reflects the new Final status and updated date.
          report.source.correctedFile = file;
          report.source.updatedDate = now.toISOString().slice(0, 10);
          report.source.status = ReportStatuses.Final;
          this.toast.success(UPLOAD_REPORT_FINALISED(report.name));
        }
        this.closeUploadModal();
      });
  }

  /**
   * Database mode: POST /Audit/reports/{id}/corrected-report. On success the
   * report is Final - reload the list so the row shows it (Upload disabled).
   * On error the dialog stays open with the server's message.
   */
  private submitDatabaseUpload(report: ReportListItem, file: File, remarks: string): void {
    const reportId = report.source.backendReportId;
    if (reportId == null) return;

    this.uploading = true;
    this.reportList.uploadCorrectedReport(reportId, file, remarks)
      .pipe(
        // Stop the "Uploading..." spinner and close the dialog on screen.
        finalize(() => {
          this.uploading = false;
          this.cdr.markForCheck();
        }),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: () => {
          this.toast.success(UPLOAD_REPORT_FINALISED(report.name));
          this.closeUploadModal();
          this.loadAllReports();
        },
        error: (err: unknown) => this.toast.error(this.uploadErrorMessage(err)),
      });
  }

  /** The API returns the reason as plain text (400 / 403 / 409) - show it as is. */
  private uploadErrorMessage(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      if (typeof err.error === 'string' && err.error.trim()) return err.error;
      if (err.status === 413) return $localize`:@@audit.auditReport.fileTooLarge:The file cannot exceed ${CORRECTED_REPORT_MAX_MB}:max: MB.`;
    }
    return $localize`:@@audit.auditReport.uploadFailed:The corrected report could not be uploaded. Please try again.`;
  }

  isUploadInvalid(controlName: string): boolean {
    const ctrl = this.uploadForm.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.form.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getError(controlName: string): string | null {
    if (!this.isInvalid(controlName)) return null;
    const errors = this.form.get(controlName)!.errors;
    if (errors?.['required']) return UPLOAD_FIELD_REQUIRED;
    return UPLOAD_FIELD_INVALID;
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  onReset(): void {
    this.form.reset();
    this.rows = 10;
    this.periodOptions = [];
    this.divisionOptions = this.divisionOptionsFor(this.isAdmin ? null : this.auditorCompanyId);
    this.applyFilters();
  }
}