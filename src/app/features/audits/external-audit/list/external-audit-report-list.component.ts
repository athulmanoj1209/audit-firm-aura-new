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
import { FileDownloadService } from '@/app/shared/services/file-download.service';
import { REPORT_SAMPLE_REPORT_FILE_URL } from '@/app/features/audits/audit-report/report-template/constants/report-sample-files.constants';
import { REPORTS_LIST_COMPANY_LOOKUP } from '@/app/features/audits/audit-report/final-report/reports-lists-static-data';
import {
  FINAL_REPORT_DEFAULT_COMPANY_COLOR,
  FinalReportViewModes,
  type FinalReportViewMode,
} from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';

import { ConfirmActionDialogComponent } from '@/app/shared/components/confirm-action-dialog/com/confirm-action-dialog.component';
import {
  ExternalAuditDrawerModes,
  type ExternalAuditReport,
  type ExternalAuditReportDrawerData,
  type ExternalAuditReportUploadResult,
  type ExternalAuditReportViewDrawerData,
} from '../models/external-audit-report.model';
import { ExternalAuditReportComponent } from '../manage/external-audit-report.component';
import { ExternalAuditReportViewComponent } from '../view/external-audit-report-view.component';
import {
  EXTERNAL_AUDIT_DRAWER,
  EXTERNAL_AUDIT_MESSAGES,
  EXTERNAL_AUDIT_PAGE_SIZE,
  EXTERNAL_AUDIT_ROWS_PER_PAGE_OPTIONS,
  EXTERNAL_AUDIT_TOAST_TITLES,
  EXTERNAL_AUDIT_TYPE_OPTIONS,
  externalAuditOpinionLabel,
  externalAuditReportTypeLabel,
  externalAuditTypeLabel,
} from '../constants/external-audit.constants';
import {
  addExternalAuditReport,
  externalAuditCompanyLabel,
  externalAuditDivisionLabel,
  loadExternalAuditReports,
  toggleExternalAuditReportActive,
  updateExternalAuditReport,
} from '../shared/external-audit-reports.data';

/**
 * Lists external audit reports in a grid or list view (same layout as the
 * Generate / Publish Report pages). "Upload" opens the upload drawer.
 */
@Component({
  selector: 'app-external-audit-report-list',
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
    ConfirmActionDialogComponent,
  ],
  templateUrl: './external-audit-report-list.component.html',
  // Shares the Generate Report page's card / row / header styles.
  styleUrls: [
    '../../audit-report/final-report/list/final-report-list.component.scss',
    './external-audit-report-list.component.scss',
  ],
})
export class ExternalAuditReportListComponent implements OnInit {
  private readonly drawer = inject(RightDrawerService);
  private readonly toast = inject(ToastService);
  private readonly downloader = inject(FileDownloadService);

  readonly FinalReportViewModes = FinalReportViewModes;
  viewMode: FinalReportViewMode = FinalReportViewModes.Grid;

  /* ── Filter state ─────────────────────────────── */
  searchQuery = '';
  selectedCompanies: string[] = [];
  selectedDivisions: string[] = [];
  selectedAuditTypes: string[] = [];
  selectedYears: string[] = [];
  currentPage = 0;
  PAGE_SIZE = EXTERNAL_AUDIT_PAGE_SIZE;
  readonly rowsPerPageOptions = EXTERNAL_AUDIT_ROWS_PER_PAGE_OPTIONS;

  readonly auditTypeFilterLabel = $localize`:@@audit.externalAudit.auditTypeUppercase:AUDIT TYPE`;
  readonly yearFilterLabel = $localize`:@@audit.externalAudit.auditYearUppercase:AUDIT YEAR`;
  readonly auditTypeFilterOptions: FilterOption[] = EXTERNAL_AUDIT_TYPE_OPTIONS;
  readonly activateLabel = $localize`:@@common.activate:Activate`;
  readonly deactivateLabel = $localize`:@@common.deactivate:Deactivate`;

  /* ── Activate / deactivate confirm ────────────── */
  showConfirmDialog = false;
  confirmTarget: ExternalAuditReport | null = null;

  /* ── Data ─────────────────────────────────────── */
  allReports: ExternalAuditReport[] = [];
  filteredReports: ExternalAuditReport[] = [];
  pagedReports: ExternalAuditReport[] = [];

  private readonly companyLookup = REPORTS_LIST_COMPANY_LOOKUP;

  /* ── Filter options (built from the loaded list) ──────────── */
  get companyFilterOptions(): FilterOption[] {
    return this.uniqueOptions(this.allReports, r => r.companyId, r => this.getCompanyLabel(r.companyId));
  }

  get divisionFilterOptions(): FilterOption[] {
    const scoped = this.selectedCompanies.length
      ? this.allReports.filter(r => this.selectedCompanies.includes(r.companyId))
      : this.allReports;
    return this.uniqueOptions(scoped, r => r.divisionId ?? '', r => this.getDivisionLabel(r));
  }

  get yearFilterOptions(): FilterOption[] {
    const years = new Set(this.allReports.flatMap(r => this.auditYears(r)));
    return Array.from(years).sort((a, b) => b - a).map(y => ({ label: `${y}`, value: `${y}` }));
  }

  /* ── Lifecycle ───────────────────────────────── */
  ngOnInit(): void {
    this.loadReports();
  }

  setViewMode(mode: FinalReportViewMode): void {
    this.viewMode = mode;
  }

  /* ── Actions ─────────────────────────────────── */
  async openUploadDrawer(): Promise<void> {
    const result = await this.drawer.open<ExternalAuditReportUploadResult>(ExternalAuditReportComponent, {
      width: EXTERNAL_AUDIT_DRAWER.Width,
      styleClass: EXTERNAL_AUDIT_DRAWER.StyleClass,
    }).afterClosed;

    if (!result) return;

    // TODO: current user name from AuthService.
    const created = addExternalAuditReport({ ...result, uploadedBy: 'Admin', uploadedDate: new Date() });
    this.toast.success(EXTERNAL_AUDIT_MESSAGES.Uploaded(created.title));
    this.currentPage = 0;
    this.loadReports();
  }

  /** Opens the upload drawer pre-filled with the report; applies the changes on submit. */
  async editReport(r: ExternalAuditReport): Promise<void> {
    const result = await this.drawer.open<ExternalAuditReportUploadResult, ExternalAuditReportDrawerData>(ExternalAuditReportComponent, {
      width: EXTERNAL_AUDIT_DRAWER.Width,
      styleClass: EXTERNAL_AUDIT_DRAWER.StyleClass,
      data: { mode: ExternalAuditDrawerModes.Edit, report: r },
    }).afterClosed;

    if (!result) return;

    // TODO: swap → this.externalAuditSvc.update(r.id, result) once the API is available.
    const updated = updateExternalAuditReport(r.id, result);
    if (!updated) return;
    this.toast.success(EXTERNAL_AUDIT_MESSAGES.Updated(updated.title), EXTERNAL_AUDIT_TOAST_TITLES.Updated);
    this.loadReports();
  }

  /* ── Activate / deactivate ───────────────────── */
  openConfirm(r: ExternalAuditReport): void {
    this.confirmTarget = r;
    this.showConfirmDialog = true;
  }

  closeConfirm(): void {
    this.showConfirmDialog = false;
    this.confirmTarget = null;
  }

  confirmToggle(): void {
    const target = this.confirmTarget;
    if (!target) return;
    // TODO: swap → this.externalAuditSvc.setActive(target.id, …) once the API is available.
    const nowActive = toggleExternalAuditReportActive(target.id);
    this.closeConfirm();
    if (nowActive == null) return;
    if (nowActive) {
      this.toast.success(EXTERNAL_AUDIT_MESSAGES.Activated(target.title), EXTERNAL_AUDIT_TOAST_TITLES.Activated);
    } else {
      this.toast.success(EXTERNAL_AUDIT_MESSAGES.Deactivated(target.title), EXTERNAL_AUDIT_TOAST_TITLES.Deactivated);
    }
  }

  /** Opens the read-only drawer showing the report's full details. */
  viewReport(r: ExternalAuditReport): void {
    this.drawer.open<null, ExternalAuditReportViewDrawerData>(ExternalAuditReportViewComponent, {
      width: EXTERNAL_AUDIT_DRAWER.ViewWidth,
      styleClass: EXTERNAL_AUDIT_DRAWER.ViewStyleClass,
      data: { report: r },
    });
  }

  /**
   * Downloads the report's file. Uploaded reports carry their own File; seed rows
   * have none yet, so they fall back to the sample report served from assets.
   * TODO: swap → this.externalAuditSvc.download(r.id) once the API is available.
   */
  download(r: ExternalAuditReport): void {
    if (r.file) {
      this.downloader.download(r.file, r.fileName);
      return;
    }
    this.downloader.download(REPORT_SAMPLE_REPORT_FILE_URL, r.fileName);
  }

  /* ── Filters ─────────────────────────────────── */
  onCompanyFilter(companies: string[]): void {
    this.selectedCompanies = companies;
    this.selectedDivisions = this.selectedDivisions.filter(id =>
      this.divisionFilterOptions.some(o => o.value === id),
    );
    this.resetPageAndFilter();
  }

  onDivisionFilter(divisions: string[]): void {
    this.selectedDivisions = divisions;
    this.resetPageAndFilter();
  }

  onAuditTypeFilter(types: string[]): void {
    this.selectedAuditTypes = types;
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
    this.selectedDivisions = [];
    this.selectedAuditTypes = [];
    this.selectedYears = [];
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
    // TODO: swap → this.externalAuditSvc.getReports() once the API is available.
    this.allReports = loadExternalAuditReports();
    this.applyFilters();
  }

  private resetPageAndFilter(): void {
    this.currentPage = 0;
    this.applyFilters();
  }

  private applyFilters(): void {
    const q = this.searchQuery.toLowerCase().trim();
    this.filteredReports = this.allReports.filter(r => {
      if (this.selectedCompanies.length && !this.selectedCompanies.includes(r.companyId)) return false;
      if (this.selectedDivisions.length && !this.selectedDivisions.includes(r.divisionId ?? '')) return false;
      if (this.selectedAuditTypes.length && !this.selectedAuditTypes.includes(r.auditType)) return false;
      if (this.selectedYears.length && !this.auditYears(r).some(y => this.selectedYears.includes(`${y}`))) return false;
      if (q && !r.title.toLowerCase().includes(q) && !r.id.toLowerCase().includes(q) &&
          !r.auditFirm.toLowerCase().includes(q) && !(r.leadAuditor ?? '').toLowerCase().includes(q) && !r.fileName.toLowerCase().includes(q) &&
          !this.getReportTypeLabel(r).toLowerCase().includes(q) &&
          !this.getCompanyLabel(r.companyId).toLowerCase().includes(q)) return false;
      return true;
    });

    // If a delete emptied the last page, step back to the last page that still has rows.
    const lastPage = Math.max(0, Math.ceil(this.filteredReports.length / this.PAGE_SIZE) - 1);
    if (this.currentPage > lastPage) this.currentPage = lastPage;
    this.updatePage();
  }

  private updatePage(): void {
    const start = this.currentPage * this.PAGE_SIZE;
    this.pagedReports = this.filteredReports.slice(start, start + this.PAGE_SIZE);
  }

  private uniqueOptions(
    reports: ExternalAuditReport[],
    value: (r: ExternalAuditReport) => string,
    label: (r: ExternalAuditReport) => string,
  ): FilterOption[] {
    const seen = new Set<string>();
    const options: FilterOption[] = [];
    for (const r of reports) {
      const v = value(r);
      if (!seen.has(v)) {
        seen.add(v);
        options.push({ label: label(r), value: v });
      }
    }
    return options;
  }

  /* ── Display helpers ─────────────────────────── */
  getCompanyLabel(id: string): string {
    return externalAuditCompanyLabel(id);
  }

  getCompanyTag(id: string): string {
    return this.companyLookup.find(c => c.id === id)?.tag ?? id.slice(0, 3).toUpperCase();
  }

  getCompanyColor(id: string): string {
    return this.companyLookup.find(c => c.id === id)?.color ?? FINAL_REPORT_DEFAULT_COMPANY_COLOR;
  }

  getDivisionLabel(r: ExternalAuditReport): string {
    return externalAuditDivisionLabel(r.divisionId);
  }

  getAuditTypeLabel(r: ExternalAuditReport): string {
    return externalAuditTypeLabel(r.auditType);
  }

  getAuditOpinionLabel(r: ExternalAuditReport): string {
    return externalAuditOpinionLabel(r.auditOpinion);
  }

  getReportTypeLabel(r: ExternalAuditReport): string {
    return externalAuditReportTypeLabel(r.reportPeriod);
  }

  /** Every calendar year the audit period touches (e.g. Apr 2024 – Mar 2025 → 2024, 2025). */
  private auditYears(r: ExternalAuditReport): number[] {
    const years: number[] = [];
    for (let y = r.auditPeriodFrom.getFullYear(); y <= r.auditPeriodTo.getFullYear(); y++) years.push(y);
    return years;
  }

  getFileExtension(r: ExternalAuditReport): string {
    return (r.fileName.split('.').pop() ?? '').toUpperCase();
  }
}
