import {
  Component, computed, inject, signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { FilterModalComponent, FilterOption } from '@/app/shared/components/filter-modal/filter-modal.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';

import { ORG_STATIC_DATA } from '@/app/features/audits/organization/company/company-org-data';
// Client-mode aware org data — same switch used by risk-register-list.
// component.ts / risk-approval-pending-list.component.ts / execution-approval-
// list.component.ts. When CLIENT_MODE_VALUE is 'internal-audit', the
// Company / Division / Sub-Division filter options are drawn from the
// single-company "DAR Exchange" *-indi-org static seed files instead of
// ORG_STATIC_DATA's multi-company audit-firm roster.
import { CLIENT_MODE_VALUE } from '@/app/core/config/client-mode';
import { COMPANIES_SEED } from '@/app/features/audits/organization/company/company-static-indi-org.data';
import { DIVISION_INDI_ORG_COMPANIES } from '@/app/features/audits/organization/divisions/division-static-indi-org.data';
import { SUB_DIVISION_INDI_ORG_COMPANIES } from '@/app/features/audits/organization/sub-divisions/sub-division-static-indi-org.data';
import { FileDownloadService } from '@/app/shared/services/file-download.service';
import {
  loadDraftReviewReports,
  reportFileCompanyLabel,
} from '@/app/features/audits/audit-report/shared/report-files.data';
import { ReportStatuses } from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';
import { AUDIT_TYPE_LABELS } from '@/app/features/audits/audit-report/final-report/constants/final-report-labels.constants';
import type { AuditReportEntry } from '@/app/features/audits/audit-report/final-report/models/final-report-list.model';
import type { ReportPeriod } from '@/app/features/audits/audit-report/final-report/models/final-report-static-data.model';
import { REPORT_SAMPLE_REPORT_FILE_URL } from '@/app/features/audits/audit-report/report-template/constants/report-sample-files.constants';
import { REPORT_EDITOR_ROUTE } from '@/app/features/audits/audit-report/report-template/constants/report-template.constants';
import {
  REPORT_EDITOR_MODES,
  REPORT_EDITOR_MODE_QUERY_PARAM,
  REVIEW_STATIC_REPORT_ID,
} from '@/app/features/audits/audit-report/report-editor/constants/report-review.constants';
import { DbReportListComponent } from '@/app/features/audits/audit-report/shared/db-report-list/db-report-list.component';
import { IS_DATABASE_REPORT_SOURCE } from '@/app/features/audits/audit-report/shared/report-data-source';
import { DRAFT_REPORT_REQUEST_REPORT_TYPE_LABELS, DRAFT_REPORT_STATUS_LABELS } from '../constants/draft-report-requests-labels.constants';
import {
  DRAFT_REPORT_STATUSES,
  DRAFT_REPORT_REQUEST_TYPE_ICONS,
  DraftReportRequestViewMode,
  DraftReportRequestViewModes,
  type DraftReportStatus,
} from '../constants/draft-report-requests.constants';

/* ── Model ─────────────────────────────────────────────────────────
   Every report on this screen is, by definition, a draft — it was
   generated from a template and hasn't been submitted for review yet.
   `status` is a real, stored field on the report (not derived) —
   set by the author or the backend workflow, e.g. once a draft is
   fully filled out it gets marked 'submit-for-review'.
──────────────────────────────────────────────────────────────────── */
// export type DraftReportStatus = 'in-review' | 'review-in-progress';

export interface DraftReport {
  id:           string;
  title:        string;
  reportType:   string;
  year:         number;
  auditArea:    string;
  templateName: string;
  status:       DraftReportStatus;
  completion:   number;
  preparedBy:   string;
  lastModified: Date;
  dueDate?:     Date;
  company:      string;
  division:     string;
  subDivision:  string;
  fileName:     string;
  fileSize:     string;
  version:      string;
  /** Set for reports created at runtime (Final Report "Add Report" / report editor generation). */
  source?:      AuditReportEntry;
}

/** Report-type values used by this screen's filter/icons, keyed by the Final Report period. */
const REPORT_PERIOD_TYPE: Record<ReportPeriod, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  half_yearly: 'Half Yearly',
  yearly: 'Yearly',
};

/**
 * This screen only lists In Review reports. They show as "Review In Progress"
 * once a reviewer has opened them, otherwise as "In Review".
 */
function toDraftReportStatus(r: AuditReportEntry): DraftReportStatus {
  return r.reviewInProgress ? DRAFT_REPORT_STATUSES.ReviewInProgress : DRAFT_REPORT_STATUSES.InReview;
}

/** Maps a Generate Reports (Final Report) entry onto this screen's draft row shape. */
function toDraftReport(r: AuditReportEntry): DraftReport {
  const fileName = r.template?.templateFileName || `${r.reportTitle}.docx`;
  return {
    id:           r.id,
    title:        r.reportTitle,
    reportType:   REPORT_PERIOD_TYPE[r.reportPeriod] ?? r.reportPeriod,
    year:         new Date(r.createdDate).getFullYear(),
    auditArea:    AUDIT_TYPE_LABELS[r.auditType] ?? r.auditType,
    templateName: r.template?.templateName ?? '',
    status:       toDraftReportStatus(r),
    completion:   100,
    preparedBy:   r.publishedByName || r.leadAuditor,
    lastModified: new Date(r.updatedDate),
    company:      reportFileCompanyLabel(r.companyId),
    division:     r.divisionName,
    subDivision:  '',
    fileName,
    fileSize:     '—',
    version:      'v1.0',
    source:       r,
  };
}

/* ── Component ──────────────────────────────────────────────────── */
@Component({
  selector: 'app-draft-reports-list',
  standalone: true,
  imports: [
    BackButtonComponent,
    CommonModule, DatePipe, ReactiveFormsModule,
    ButtonModule, InputTextModule, TooltipModule,
    FilterModalComponent,

    DrawIconComponent,
    DbReportListComponent,],
  templateUrl: './draft-report-requests-list.component.html',
  styleUrl: './draft-report-requests-list.component.scss',
})
export class DraftReportsListComponent {
  private readonly router = inject(Router);
  private readonly downloader = inject(FileDownloadService);

  // Same data as Generate Reports (Final Report list), limited to reports whose
  // status is In Review (shown as In Review / Review In Progress), newest first.
  // TODO: replace with the draft-reports API.
  readonly items    = signal<DraftReport[]>(
    loadDraftReviewReports()
      .filter(r => r.status === ReportStatuses.InReview)
      .map(toDraftReport),
  );
  readonly viewMode = signal<'grid' | 'list'>('grid');

  // 'database' -> the page shows <app-db-report-list mode="reviewer"> (reports
  // waiting for the logged-in reviewer, from the API) instead of the static
  // list. Switched in audit-report/shared/report-data-source.ts.
  readonly isDatabaseSource = IS_DATABASE_REPORT_SOURCE;

  // ── Reactive search control ─────────────────────────────────────
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly search = toSignal(this.searchControl.valueChanges, { initialValue: '' });

  // ── Filter state (multi-select arrays) ───────────────────────────
  // Order mirrors the desired dropdown order:
  // report type, year, status, prepared by, company, division, sub-division.
  readonly filterReportTypes = signal<string[]>([]);
  readonly filterYears       = signal<string[]>([]);
  readonly filterStatuses    = signal<string[]>([]);
  readonly filterPreparedBys = signal<string[]>([]);
  readonly filterCompanies   = signal<string[]>([]);
  readonly filterDivisions   = signal<string[]>([]);
  readonly filterSubDivisions = signal<string[]>([]);

  // ── Static options ────────────────────────────────────────────────
  readonly reportTypeOptions: FilterOption[] = Object.entries(DRAFT_REPORT_REQUEST_REPORT_TYPE_LABELS).map(([value, label]) => ({label, value,}));
  readonly statusOptions: FilterOption[] = Object.values(DRAFT_REPORT_STATUSES).map(value => ({ label: DRAFT_REPORT_STATUS_LABELS[value], value, }));
  /** True when this build is running in single-company "internal audit" mode. */
  readonly isInternalAuditMode = CLIENT_MODE_VALUE === 'internal-audit';
  readonly ViewModes = DraftReportRequestViewModes;

  /**
   * Company filter options.
   *
   * Internal-audit mode: every company defined in COMPANIES_SEED
   * (company-static-indi-org.data.ts) — the full single-company org
   * directory, not just the multi-company audit-firm roster.
   *
   * Audit-firm mode (unchanged): sourced from company-org-data.ts — the
   * same shared static-data file every other Company filter/drawer in the
   * app reads from. Value is the company's display NAME (matching
   * DraftReport.company).
   */
  readonly companyOptions = computed<FilterOption[]>(() => {
    if (this.isInternalAuditMode) {
      return COMPANIES_SEED
        .map(c => ({ label: c.companyName, value: c.companyName }))
        .sort((a, b) => a.label.localeCompare(b.label));
    }
    return ORG_STATIC_DATA
      .map(c => ({ label: c.companyName, value: c.companyName }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  /**
   * Division narrows to whatever Companies are currently checked in the
   * Filters modal (all divisions, across every company, when none are
   * checked yet).
   *
   * Internal-audit mode: pulled from DIVISION_INDI_ORG_COMPANIES
   * (division-static-indi-org.data.ts) instead of company-org-data.ts.
   */
  readonly divisionOptions = computed<FilterOption[]>(() => {
    const selectedCompanies = this.filterCompanies();

    if (this.isInternalAuditMode) {
      const companies = selectedCompanies.length
        ? DIVISION_INDI_ORG_COMPANIES.filter(c => selectedCompanies.includes(c.companyName))
        : DIVISION_INDI_ORG_COMPANIES;
      const names = new Set(companies.flatMap(c => c.divisions).map(b => b.divisionName));
      return [...names].sort().map(v => ({ label: v, value: v }));
    }

    const companies = selectedCompanies.length
      ? ORG_STATIC_DATA.filter(c => selectedCompanies.includes(c.companyName))
      : ORG_STATIC_DATA;
    const names = new Set(companies.flatMap(c => c.divisions).map(b => b.divisionName));
    return [...names].sort().map(v => ({ label: v, value: v }));
  });

  /**
   * Sub-Division narrows to whatever Companies/Divisions are currently
   * checked.
   *
   * Internal-audit mode: pulled from SUB_DIVISION_INDI_ORG_COMPANIES
   * (sub-division-static-indi-org.data.ts) instead of company-org-data.ts.
   */
  readonly subDivisionOptions = computed<FilterOption[]>(() => {
    const selectedCompanies = this.filterCompanies();
    const selectedDivisions = this.filterDivisions();

    if (this.isInternalAuditMode) {
      const companies = selectedCompanies.length
        ? SUB_DIVISION_INDI_ORG_COMPANIES.filter(c => selectedCompanies.includes(c.companyName))
        : SUB_DIVISION_INDI_ORG_COMPANIES;
      const divisions = companies.flatMap(c => c.divisions)
        .filter(b => !selectedDivisions.length || selectedDivisions.includes(b.divisionName));
      const names = new Set(divisions.flatMap(b => b.subDivisions).map(d => d.subDivisionName));
      return [...names].sort().map(v => ({ label: v, value: v }));
    }

    const companies = selectedCompanies.length
      ? ORG_STATIC_DATA.filter(c => selectedCompanies.includes(c.companyName))
      : ORG_STATIC_DATA;
    const divisions = companies.flatMap(c => c.divisions)
      .filter(b => !selectedDivisions.length || selectedDivisions.includes(b.divisionName));
    const names = new Set(divisions.flatMap(b => b.subDivisions).map(d => d.subDivisionName));
    return [...names].sort().map(v => ({ label: v, value: v }));
  });

  // ── Dynamic options ───────────────────────────────────────────────
  readonly yearOptions = computed<FilterOption[]>(() =>
    [...new Set(this.items().map(i => i.year))]
      .sort((a, b) => b - a)
      .map(y => ({ label: String(y), value: String(y) })),
  );
  readonly preparerOptions = computed<FilterOption[]>(() =>
    [...new Set(this.items().map(i => i.preparedBy))].sort()
      .map(v => ({ label: v, value: v })),
  );

  // ── Stats (read straight from the stored status field) ────────────
  readonly stats = computed(() => {
    const all = this.items();
    return {
      total:    all.length,
      inReview:         all.filter(i => i.status === DRAFT_REPORT_STATUSES.InReview).length,
      reviewInProgress: all.filter(i => i.status === DRAFT_REPORT_STATUSES.ReviewInProgress).length,
    };
  });

  // ── Filtered list ─────────────────────────────────────────────────
  readonly filtered = computed(() => {
    let list = this.items();
    const q = this.search().trim().toLowerCase();
    if (q) list = list.filter(i =>
      i.id.toLowerCase().includes(q) ||
      i.title.toLowerCase().includes(q) ||
      i.preparedBy.toLowerCase().includes(q),
    );
    const reportTypes  = this.filterReportTypes();
    const years         = this.filterYears();
    const statuses      = this.filterStatuses();
    const preparedBys   = this.filterPreparedBys();
    const companies     = this.filterCompanies();
    const divisions     = this.filterDivisions();
    const subDivisions  = this.filterSubDivisions();

    if (reportTypes.length)  list = list.filter(i => reportTypes.includes(i.reportType));
    if (years.length)        list = list.filter(i => years.includes(String(i.year)));
    if (statuses.length)     list = list.filter(i => statuses.includes(i.status));
    if (preparedBys.length)  list = list.filter(i => preparedBys.includes(i.preparedBy));
    if (companies.length)    list = list.filter(i => companies.includes(i.company));
    if (divisions.length)    list = list.filter(i => divisions.includes(i.division));
    if (subDivisions.length) list = list.filter(i => subDivisions.includes(i.subDivision));
    return list;
  });

  readonly hasFilters = computed(() =>
    !!this.search().trim() ||
    this.filterReportTypes().length > 0 ||
    this.filterYears().length > 0 ||
    this.filterStatuses().length > 0 ||
    this.filterPreparedBys().length > 0 ||
    this.filterCompanies().length > 0 ||
    this.filterDivisions().length > 0 ||
    this.filterSubDivisions().length > 0,
  );

  // ── Actions ───────────────────────────────────────────────────────
  clearAll(): void {
    this.searchControl.setValue('');
    this.filterReportTypes.set([]);
    this.filterYears.set([]);
    this.filterStatuses.set([]);
    this.filterPreparedBys.set([]);
    this.filterCompanies.set([]);
    this.filterDivisions.set([]);
    this.filterSubDivisions.set([]);
  }

  /**
   * Opens the draft report in the report editor's read-only REVIEW mode,
   * where the reviewer can only add comments.
   * TODO: open `item`'s own reportId - every row opens the static report for now.
   */
  reviewReport(item: DraftReport): void {
    // Opening a report starts its review. Persist on the shared report so it
    // stays "Review In Progress" when the reviewer comes back to this list.
    if (item.source) item.source.reviewInProgress = true;
    this.router.navigate([REPORT_EDITOR_ROUTE], {
      queryParams: {
        reportId: REVIEW_STATIC_REPORT_ID,
        [REPORT_EDITOR_MODE_QUERY_PARAM]: REPORT_EDITOR_MODES.Review,
      },
    });
  }

  /** Downloads the report file. Replace the mock blob with a real API call, e.g.:
   *  this.reportService.download(item.id).subscribe(blob => saveAs(blob, item.fileName));
   */
  downloadReport(item: DraftReport): void {
    if (item.source) {
      // Newly created report: serve the file the report editor generated, or
      // the sample report file for drawer-created reports with no file yet.
      this.downloader.download(item.source.generatedFileUrl ?? REPORT_SAMPLE_REPORT_FILE_URL, item.fileName);
      return;
    }
    const blob = new Blob([`Draft report placeholder: ${item.title} (${item.version})`], {
      type: 'application/octet-stream',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = item.fileName;
    link.click();
    URL.revokeObjectURL(url);
  }

  reportTypeLabel(type: string): string {
    return DRAFT_REPORT_REQUEST_REPORT_TYPE_LABELS[type] ?? type;
  }

  /* ── Helpers ──────────────────────────────────────────────────── */
  statusLabel(status: DraftReportStatus): string {
    return DRAFT_REPORT_STATUS_LABELS[status] ?? status;
  }
  reportTypeIcon(type: string): string {
    return DRAFT_REPORT_REQUEST_TYPE_ICONS[type] ?? 'pi-file';
  }
  trackById = (_: number, i: DraftReport) => i.id;
}
