import { isBackendUnavailable } from '@/app/core/interceptors/error.interceptor';
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DividerModule } from 'primeng/divider';

import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { FilterModalComponent, FilterOption } from '@/app/shared/components/filter-modal/filter-modal.component';
import { PaginationBarComponent } from '@/app/shared/components/pagination-bar/pagination-bar.component';
import { RightDrawerService } from '@/app/shared/components/right-drawer-host/services/right-drawer.service';
import { ToastService } from '@/app/shared/components/toast/services/toast.service';
import { loadApprovedReports } from '@/app/features/audits/audit-report/shared/report-files.data';
import { IS_DATABASE_REPORT_SOURCE } from '@/app/features/audits/audit-report/shared/report-data-source';
import { ReportListService } from '@/app/features/audits/audit-report/shared/services/report-list.service';
import { mapDbApprovedReport } from '../helpers/db-approved-report.mapper';
import { REPORTS_LIST_COMPANY_LOOKUP } from '@/app/features/audits/audit-report/final-report/reports-lists-static-data';
import type { AuditReportEntry } from '@/app/features/audits/audit-report/final-report/models/final-report-list.model';
import type { AuditType, ReportPeriod, ReportStatus } from '@/app/features/audits/audit-report/final-report/models/final-report-static-data.model';
import {
  FINAL_REPORT_DEFAULT_COMPANY_COLOR,
  FINAL_REPORT_DRAWER,
  FinalReportViewModes,
  MONTH_SHORT_NAMES,
  PERIOD_ZONE_HALVES,
  PERIOD_ZONE_PREFIXES,
  PERIOD_ZONE_QUARTERS,
  ReportPeriods,
  ReportStatuses,
  type FinalReportViewMode,
} from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';
import {
  AUDIT_TYPE_LABELS,
  REPORT_PERIOD_LABELS,
  REPORT_PERIOD_OPTIONS,
  REPORT_STATUS_DEFAULT_SEVERITY,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_SEVERITY,
  monthPeriodZoneLabel,
  type ReportStatusSeverity,
} from '@/app/features/audits/audit-report/final-report/constants/final-report-labels.constants';
import { PublishReportComponent } from '../manage/publish-report.component';
import type { PublishReportDrawerData, PublishReportResult } from '../models/publish-report.model';
import {
  PUBLISH_REPORT_MESSAGES,
  PUBLISH_REPORT_PAGE_SIZE,
  PUBLISH_REPORT_ROWS_PER_PAGE_OPTIONS,
} from '../constants/publish-report.constants';

/**
 * Lists every Approved report in a grid or list view (same layout as the
 * Generate Report page). "Publish" opens a drawer to add notes and publish it.
 */
@Component({
  selector: 'app-publish-report-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    TagModule,
    TooltipModule,
    DividerModule,
    FilterModalComponent,
    PaginationBarComponent,
    DrawIconComponent,
    BackButtonComponent,
  ],
  templateUrl: './publish-report-list.component.html',
  // Shares the Generate Report page's card / row / header styles.
  styleUrls: [
    '../../final-report/list/final-report-list.component.scss',
    './publish-report-list.component.scss',
  ],
})
export class PublishReportListComponent implements OnInit {
  private readonly drawer = inject(RightDrawerService);
  private readonly toast = inject(ToastService);
  private readonly reportList = inject(ReportListService);

  // 'database' (REPORT_DATA_SOURCE in shared/report-data-source.ts) -> the
  // Approved reports the logged-in auditor leads, from GET /Audit/reports/approved;
  // the drawer publishes through the API. 'static' -> the seed data, as before.
  readonly isDatabaseSource = IS_DATABASE_REPORT_SOURCE;
  loading = false;

  readonly FinalReportViewModes = FinalReportViewModes;
  viewMode: FinalReportViewMode = FinalReportViewModes.Grid;

  /* ── Filter state ─────────────────────────────── */
  searchQuery = '';
  selectedCompanies: string[] = [];
  selectedDivisionCodes: string[] = [];
  selectedReportPeriods: string[] = [];
  selectedYears: string[] = [];
  selectedPeriodZones: string[] = [];
  currentPage = 0;
  PAGE_SIZE = PUBLISH_REPORT_PAGE_SIZE;
  readonly rowsPerPageOptions = PUBLISH_REPORT_ROWS_PER_PAGE_OPTIONS;

  readonly reportTypeFilterLabel = $localize`:@@audit.auditReport.reportTypeUppercase:REPORT TYPE`;
  readonly periodFilterLabel = $localize`:@@audit.auditReport.periodUppercase:PERIOD`;
  readonly reportPeriodFilterOptions: FilterOption[] = REPORT_PERIOD_OPTIONS;

  /* ── Data ─────────────────────────────────────── */
  /** Approved reports, loaded once; filters only narrow this down. */
  approvedReports: AuditReportEntry[] = [];
  filteredReports: AuditReportEntry[] = [];
  pagedReports: AuditReportEntry[] = [];

  private readonly companyLookup = REPORTS_LIST_COMPANY_LOOKUP;

  /* ── Filter options (built from the approved list only) ──────────── */
  get companyFilterOptions(): FilterOption[] {
    return this.uniqueOptions(this.approvedReports, r => r.companyId, r => this.getCompanyLabel(r.companyId));
  }

  get divisionFilterOptions(): FilterOption[] {
    const scoped = this.selectedCompanies.length
      ? this.approvedReports.filter(r => this.selectedCompanies.includes(r.companyId))
      : this.approvedReports;
    return this.uniqueOptions(scoped, r => r.divisionCode, r => r.divisionName);
  }

  get yearFilterOptions(): FilterOption[] {
    const years = new Set(this.approvedReports.map(r => new Date(r.createdDate).getFullYear()));
    return Array.from(years).sort((a, b) => b - a).map(y => ({ label: `${y}`, value: `${y}` }));
  }

  /** The specific-period field is hidden until a report type is chosen. */
  get periodZoneVisible(): boolean {
    return this.selectedReportPeriods.length > 0;
  }

  get periodZoneOptions(): FilterOption[] {
    const options: FilterOption[] = [];
    if (this.selectedReportPeriods.includes(ReportPeriods.Monthly)) {
      MONTH_SHORT_NAMES.forEach((m, i) => {
        const zone = `${PERIOD_ZONE_PREFIXES.Month}${i + 1}`;
        options.push({ label: monthPeriodZoneLabel(zone, m), value: zone });
      });
    }
    if (this.selectedReportPeriods.includes(ReportPeriods.Quarterly)) {
      PERIOD_ZONE_QUARTERS.forEach(q => options.push({ label: q, value: q }));
    }
    if (this.selectedReportPeriods.includes(ReportPeriods.HalfYearly)) {
      PERIOD_ZONE_HALVES.forEach(h => options.push({ label: h, value: h }));
    }
    if (this.selectedReportPeriods.includes(ReportPeriods.Yearly)) {
      const years = new Set<number>();
      for (const r of this.approvedReports) {
        if (r.reportPeriod === ReportPeriods.Yearly) years.add(new Date(r.createdDate).getFullYear());
      }
      Array.from(years).sort((a, b) => b - a)
        .forEach(y => options.push({ label: `${y}`, value: `${PERIOD_ZONE_PREFIXES.Year}${y}` }));
    }
    return options;
  }

  /* ── Lifecycle ───────────────────────────────── */
  ngOnInit(): void {
    this.loadReports();
  }

  setViewMode(mode: FinalReportViewMode): void {
    this.viewMode = mode;
  }

  /* ── Actions ─────────────────────────────────── */
  async publishReport(rep: AuditReportEntry): Promise<void> {
    const ref = this.drawer.open<PublishReportResult, PublishReportDrawerData>(PublishReportComponent, {
      width: FINAL_REPORT_DRAWER.ProfileWidth,
      styleClass: FINAL_REPORT_DRAWER.ProfileStyleClass,
      data: { report: rep },
    });

    const result = await ref.afterClosed;
    if (!result) return;

    // Database mode: the drawer already published it through the API - just
    // reload (the report is Published now and leaves this list).
    if (this.isDatabaseSource) {
      this.toast.success(PUBLISH_REPORT_MESSAGES.Published(rep.reportTitle));
      this.loadReports();
      return;
    }

    // Persist on the shared report entry so the Generate Report list and every
    // other page reading AUDIT_REPORTS sees the new status straight away.
    const today = new Date().toISOString().slice(0, 10);
    rep.status = ReportStatuses.Published;
    rep.publishNotes = result.publishNotes;
    rep.signOffNotes = result.signOffNotes;
    rep.publishedDate = today;
    rep.updatedDate = today;

    this.toast.success(PUBLISH_REPORT_MESSAGES.Published(rep.reportTitle));
    this.loadReports();
  }

  /* ── Filters ─────────────────────────────────── */
  onCompanyFilter(companies: string[]): void {
    this.selectedCompanies = companies;
    this.selectedDivisionCodes = this.selectedDivisionCodes.filter(code =>
      this.divisionFilterOptions.some(o => o.value === code),
    );
    this.resetPageAndFilter();
  }

  onDivisionFilter(divisions: string[]): void {
    this.selectedDivisionCodes = divisions;
    this.resetPageAndFilter();
  }

  onReportPeriodFilter(periods: string[]): void {
    this.selectedReportPeriods = periods;
    this.selectedPeriodZones = this.selectedPeriodZones.filter(z =>
      this.periodZoneOptions.some(o => o.value === z),
    );
    this.resetPageAndFilter();
  }

  onPeriodZoneFilter(zones: string[]): void {
    this.selectedPeriodZones = zones;
    this.resetPageAndFilter();
  }

  onYearFilter(years: string[]): void {
    this.selectedYears = years;
    this.resetPageAndFilter();
  }

  onSearch(): void {
    this.resetPageAndFilter();
  }

  onFiltersCleared(): void {
    this.selectedCompanies = [];
    this.selectedDivisionCodes = [];
    this.selectedReportPeriods = [];
    this.selectedYears = [];
    this.selectedPeriodZones = [];
    this.resetPageAndFilter();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.updatePage();
  }

  onRowsChange(rows: number): void {
    this.PAGE_SIZE = rows;
    this.currentPage = 0;
    this.updatePage();
  }

  private loadReports(): void {
    if (!this.isDatabaseSource) {
      this.approvedReports = loadApprovedReports();
      this.applyFilters();
      return;
    }

    this.loading = true;
    this.reportList.getApprovedReports().subscribe({
      next: (items) => {
        this.loading = false;
        this.approvedReports = items.map(mapDbApprovedReport);
        this.applyFilters();
      },
      error: (err) => {
        this.loading = false;
        this.approvedReports = [];
        this.applyFilters();
        if (isBackendUnavailable(err)) return; // maintenance toast already shown
        this.toast.error(PUBLISH_REPORT_MESSAGES.LoadFailed);
      },
    });
  }

  private resetPageAndFilter(): void {
    this.currentPage = 0;
    this.applyFilters();
  }

  private applyFilters(): void {
    const q = this.searchQuery.toLowerCase().trim();
    this.filteredReports = this.approvedReports.filter(r => {
      if (this.selectedCompanies.length && !this.selectedCompanies.includes(r.companyId)) return false;
      if (this.selectedDivisionCodes.length && !this.selectedDivisionCodes.includes(r.divisionCode)) return false;
      if (this.selectedReportPeriods.length && !this.selectedReportPeriods.includes(r.reportPeriod)) return false;
      if (this.selectedPeriodZones.length && !this.selectedPeriodZones.includes(r.periodZone)) return false;
      if (this.selectedYears.length && !this.selectedYears.includes(`${new Date(r.createdDate).getFullYear()}`)) return false;
      if (q && !r.reportTitle.toLowerCase().includes(q) && !r.id.toLowerCase().includes(q) &&
          !r.leadAuditor.toLowerCase().includes(q)) return false;
      return true;
    });

    // If publishing emptied the last page, step back to the last page that still has rows.
    const lastPage = Math.max(0, Math.ceil(this.filteredReports.length / this.PAGE_SIZE) - 1);
    if (this.currentPage > lastPage) this.currentPage = lastPage;
    this.updatePage();
  }

  private updatePage(): void {
    const start = this.currentPage * this.PAGE_SIZE;
    this.pagedReports = this.filteredReports.slice(start, start + this.PAGE_SIZE);
  }

  private uniqueOptions(
    reports: AuditReportEntry[],
    value: (r: AuditReportEntry) => string,
    label: (r: AuditReportEntry) => string,
  ): FilterOption[] {
    const seen = new Set<string>();
    const options: FilterOption[] = [];
    for (const r of reports) {
      const v = value(r);
      if (v && !seen.has(v)) {
        seen.add(v);
        options.push({ label: label(r), value: v });
      }
    }
    return options;
  }

  /* ── Display helpers ─────────────────────────── */
  getCompanyLabel(val: string): string {
    return this.companyLookup.find(c => c.id === val)?.label ?? val;
  }

  getCompanyTag(val: string): string {
    return this.companyLookup.find(c => c.id === val)?.tag ?? val.toUpperCase();
  }

  getCompanyColor(val: string): string {
    return this.companyLookup.find(c => c.id === val)?.color ?? FINAL_REPORT_DEFAULT_COMPANY_COLOR;
  }

  getAuditTypeLabel(val: AuditType): string {
    return AUDIT_TYPE_LABELS[val] ?? val;
  }

  getReportPeriodLabel(val: ReportPeriod): string {
    return REPORT_PERIOD_LABELS[val] ?? val;
  }

  getStatusLabel(val: ReportStatus): string {
    return REPORT_STATUS_LABELS[val] ?? val;
  }

  getStatusSeverity(val: ReportStatus): ReportStatusSeverity {
    return REPORT_STATUS_SEVERITY[val] ?? REPORT_STATUS_DEFAULT_SEVERITY;
  }
}
