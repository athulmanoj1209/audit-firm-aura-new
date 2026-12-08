import { ChangeDetectorRef, Component, Input, OnInit, OnDestroy, inject } from '@angular/core';
import {
  FormBuilder, FormGroup, ReactiveFormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subject, takeUntil, of, finalize, map, catchError } from 'rxjs';

import { SelectModule } from 'primeng/select';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { TagModule } from 'primeng/tag';
import {
  REPORT_STATUS_DEFAULT_SEVERITY,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_SEVERITY,
  type ReportStatusSeverity,
} from '@/app/features/audits/audit-report/final-report/constants/final-report-labels.constants';
import { FileDownloadService } from '@/app/shared/services/file-download.service';
import { ReportStatuses } from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';

// TODO: swap the shared in-memory report list for a real service, e.g.:
// import { ReportDownloadService } from '@/app/services/reports/report-download.service';

import { REPORT_SAMPLE_REPORT_FILE_URL } from '@/app/features/audits/audit-report/report-template/constants/report-sample-files.constants';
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
import { ReportListService } from '@/app/features/audits/audit-report/shared/services/report-list.service';
import { DB_REPORT_NO_DATA, mapDbPublishedReport } from '@/app/features/audits/audit-report/shared/helpers/db-published-report.mapper';

// Placeholder source for reports that have no generated file of their own (seed data) (resolved per active client).
const SAMPLE_REPORT_FILE_URL = REPORT_SAMPLE_REPORT_FILE_URL;

// ── Types ───────────────────────────────────────────────────────────────────
/**
 * - admin   → every company, free company filter
 * - auditor → scoped to one company, no company filter
 * - client  → scoped to one company, shown pre-selected and locked
 */
export type UserRole = 'admin' | 'auditor' | 'client';
export type ReportType = ReportFileType;
/** Which file to download for a given report row. */
export type ReportVariant = 'auto' | 'corrected';

export interface SelectOption { label: string; value: number | string; }
export interface ReportTypeOption { label: string; value: ReportType; }
export interface PeriodOption { label: string; value: string; }
/** A month header with its weeks nested inside, used for the grouped weekly period select. */
export interface PeriodGroupOption { label: string; items: PeriodOption[]; }

/** Rows come from the same report list the Final Report page shows. */
export type ReportListItem = ReportFileItem;

@Component({
  selector: 'app-report-download',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SelectModule, PaginatorModule, TagModule, BackButtonComponent],
  templateUrl: './download-report-list.component.html',
  styleUrls: ['./download-report-list.component.scss'],
})
export class ReportDownloadComponent implements OnInit, OnDestroy {

  /** Set by the host/route/auth-guard. TODO: replace with this.auth.currentUser.role */
  //@Input() userRole: UserRole = 'auditor';
   @Input() userRole: UserRole = 'admin';

  readonly clickToClearLabel = $localize`:@@audit.auditReport.clickToClear:Click to clear`;
  readonly downloadCorrectedLabel = $localize`:@@audit.auditReport.downloadCorrectedReport:Download corrected uploaded report`;
  readonly correctedNotAvailableLabel = $localize`:@@audit.auditReport.correctedReportNotAvailable:Corrected report available once the final report is uploaded`;

  form!: FormGroup;

  companyOptions: SelectOption[]    = reportFileCompanyOptions();
  divisionOptions: SelectOption[]     = [];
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

  // Keyed by `${reportId}:${variant}` so the two download actions on one row
  // track their loading state independently.
  private downloadingKeys = new Set<string>();

  // TODO: replace with the auditor's / client's actual company from AuthService
  private readonly auditorCompanyId: string = REPORT_FILES_DEFAULT_COMPANY_ID;

  private allDivisions: ReportFileDivision[] = reportFileDivisions();

  private destroy$ = new Subject<void>();
  private readonly downloader = inject(FileDownloadService);
  private readonly route = inject(ActivatedRoute);
  private readonly reportList = inject(ReportListService);
  // Zoneless app: async field changes need markForCheck to be rendered.
  private readonly cdr = inject(ChangeDetectorRef);

  /**
   * Database mode: every Published report comes from GET /Audit/reports/published.
   * The Reports table has no company / division / period, so the filters are hidden.
   */
  readonly isDatabaseSource = IS_DATABASE_REPORT_SOURCE;

  constructor(private fb: FormBuilder) {}

  // ── Derived flags ─────────────────────────────────────────────────────────
  get isAdmin(): boolean { return this.userRole === 'admin'; }

  get isClient(): boolean { return this.userRole === 'client'; }

  /** Admin picks any company; client sees their own company pre-selected (locked). */
  get showCompanyFilter(): boolean { return this.isAdmin || this.isClient; }

  /** Company pre-selected in the filter: the client's own company, otherwise none. */
  private get defaultCompanyId(): string | null { return this.isClient ? this.auditorCompanyId : null; }

  get selectedReportType(): ReportType | null { return this.form?.get('reportType')?.value ?? null; }

  get periodZoneVisible(): boolean {
    return !!this.selectedReportType && this.selectedReportType !== 'yearly';
  }

  get hasResults(): boolean { return this.filteredReports.length > 0; }

  // ── Lifecycle ─────────────────────────────────────────────────────────────
  ngOnInit(): void {
    // Routes can set the role via data, e.g. the client route uses { userRole: 'client' }.
    const routeRole = this.route.snapshot.data?.['userRole'] as UserRole | undefined;
    if (routeRole) { this.userRole = routeRole; }

    this.yearOptions = this.buildYearOptions();

    // Optional ?division=<code> (e.g. from the client dashboard's "View all") pre-selects that division.
    const divisionParam = this.route.snapshot.queryParamMap.get('division');
    // Database mode has no divisions, so the pre-select is skipped.
    const initialDivision = !this.isDatabaseSource && divisionParam && this.allDivisions.some(d => d.id === divisionParam)
      ? divisionParam : null;

    // All filter fields are optional — every one of them just narrows the
    // already-loaded report list, none of them gate whether it loads.
    // Database mode: no company lock either - every Published report is listed.
    this.form = this.fb.group({
      company:    [{ value: this.isDatabaseSource ? null : this.defaultCompanyId, disabled: this.isClient }],
      division:   [initialDivision],
      reportType: [null],
      year:       [null],
      periodZone: [null],
    });

    this.divisionOptions = this.divisionOptionsFor(this.isAdmin ? null : this.auditorCompanyId);

    if (this.isAdmin) {
      this.form.get('company')!.valueChanges.pipe(takeUntil(this.destroy$))
        .subscribe((id: number | string | null) => {
          this.divisionOptions = this.divisionOptionsFor(id);
          // Drop the chosen division if it doesn't belong to the newly selected company.
          const divisionCtrl = this.form.get('division')!;
          if (id && divisionCtrl.value != null &&
              !this.allDivisions.some(d => d.id === divisionCtrl.value && d.companyId === id)) {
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
      case 'monthly': {
        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        return months.map((m, i) => ({ label: `M${i + 1} · ${m}`, value: `M${i + 1}` }));
      }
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
    const monthNames = [
      'January','February','March','April','May','June',
      'July','August','September','October','November','December',
    ];
    const groups: PeriodGroupOption[] = monthNames.map(label => ({ label, items: [] }));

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
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}`;
  }

  private buildYearOptions(): SelectOption[] {
    return reportFileYearOptions();
  }

  // ── Report list ───────────────────────────────────────────────────────────
  private divisionOptionsFor(companyId: number | string | null): SelectOption[] {
    const divisions = companyId == null
      ? this.allDivisions
      : this.allDivisions.filter(d => d.companyId === companyId);
    return divisions.map(d => ({ label: d.name, value: d.id }));
  }

  /** Loads the full report list once. Filters never re-fetch — they only narrow this down. */
  private loadAllReports(): void {
    this.loadingReports = true;
    // Database mode: every Published report (open to all users).
    // Static mode: the same report list the Final Report page shows, so
    // reports generated/added there are available here straight away.
    const source$: Observable<ReportListItem[]> = this.isDatabaseSource
      ? this.reportList.getPublishedReports().pipe(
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

  // ── Download ──────────────────────────────────────────────────────────────
  private downloadKey(reportId: string, variant: ReportVariant): string {
    return `${reportId}:${variant}`;
  }

  isDownloading(reportId: string, variant: ReportVariant): boolean {
    return this.downloadingKeys.has(this.downloadKey(reportId, variant));
  }

  /** The corrected report exists only once the report is Final (uploaded from Upload Reports). */
  canDownloadCorrected(report: ReportListItem): boolean {
    return report.source.status === ReportStatuses.Final;
  }

  /**
   * Client view shows one report per row: Published → system-generated only,
   * Final → corrected only. Other roles still see both buttons.
   */
  showAutoButton(report: ReportListItem): boolean {
    return !(this.isClient && report.source.status === ReportStatuses.Final);
  }

  showCorrectedButton(report: ReportListItem): boolean {
    return !this.isClient || this.canDownloadCorrected(report);
  }

  /**
   * `variant` selects which file to fetch:
   *  - 'auto'      → the system auto-generated report (the file the report
   *                  editor produced, or the sample file for seed reports)
   *  - 'corrected' → the corrected version uploaded from Upload Reports -
   *                  Final reports only (the button is disabled otherwise)
   */
  download(report: ReportListItem, variant: ReportVariant): void {
    if (variant === 'corrected') {
      if (!this.canDownloadCorrected(report)) return;
      // Database: GET /Audit/reports/{id}/corrected-report. Static: the in-memory upload.
      const corrected = report.source.correctedFileUrl ?? report.source.correctedFile;
      if (corrected) {
        this.downloader.download(corrected, `${report.name} (corrected).docx`);
      }
      return;
    }
    this.downloader.download(report.source.generatedFileUrl ?? SAMPLE_REPORT_FILE_URL, `${report.name}.docx`);
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.form.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getError(controlName: string, label: string): string | null {
    if (!this.isInvalid(controlName)) return null;
    const errors = this.form.get(controlName)!.errors;
    if (errors?.['required']) return `${label} is required`;
    return `${label} is invalid`;
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  onReset(): void {
    // Keep the client's company selected — it's locked, not a filter they can clear.
    this.form.reset({ company: this.defaultCompanyId });
    this.rows = 10;
    this.periodOptions = [];
    this.divisionOptions = this.divisionOptionsFor(this.isAdmin ? null : this.auditorCompanyId);
    this.applyFilters();
  }
}