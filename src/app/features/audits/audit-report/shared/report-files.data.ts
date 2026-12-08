// Shared data source for the Download Reports and Upload Reports pages.
//
// Both pages read the live `AUDIT_REPORTS` array but only list reports whose
// status is Published or Final - publishing a report from the Publish Reports
// page flips its status on the shared entry, so it shows up here straight away,
// and uploading its file from Upload Reports moves it on to Final.

import { AUDIT_REPORTS } from '@/app/features/audits/audit-report/final-report/list/final-report-list.component';
import { REPORTS_LIST_STATIC_COMPANIES } from '@/app/features/audits/audit-report/final-report/reports-lists-static-data';
import { ReportPeriods, ReportStatuses } from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';
import type { AuditReportEntry } from '@/app/features/audits/audit-report/final-report/models/final-report-list.model';

export type ReportFileType = 'weekly' | 'monthly' | 'quarterly' | 'half_yearly' | 'yearly';

export interface ReportFileOption { label: string; value: string; }

export interface ReportFileDivision { id: string; companyId: string; name: string; }

export interface ReportFileItem {
  id: string;
  name: string;
  divisionLabel: string;
  divisionId: string;
  companyId: string;
  reportType: ReportFileType;
  /** 'M3', 'Q2', 'H1', ... or '' for yearly. */
  period: string;
  year: number;
  generatedDate: Date;
  lastUpdated: Date;
  /** The underlying Final Report entry - mutate this to persist changes across pages. */
  source: AuditReportEntry;
}

/** Companies that own at least one division or report, in seed order. */
export function reportFileCompanyOptions(): ReportFileOption[] {
  const options: ReportFileOption[] = REPORTS_LIST_STATIC_COMPANIES.map(c => ({ label: c.companyName, value: c.id }));
  const seen = new Set(options.map(o => o.value));
  for (const r of AUDIT_REPORTS) {
    if (r.companyId && !seen.has(r.companyId)) {
      seen.add(r.companyId);
      options.push({ label: r.companyId, value: r.companyId });
    }
  }
  return options;
}

/** Every known division, including ones only referenced by a generated report. */
export function reportFileDivisions(): ReportFileDivision[] {
  const divisions: ReportFileDivision[] = REPORTS_LIST_STATIC_COMPANIES.flatMap(c =>
    c.divisions.map(d => ({ id: d.divisionCode, companyId: c.id, name: d.divisionName })),
  );
  const seen = new Set(divisions.map(d => d.id));
  for (const r of AUDIT_REPORTS) {
    if (r.divisionCode && !seen.has(r.divisionCode)) {
      seen.add(r.divisionCode);
      divisions.push({ id: r.divisionCode, companyId: r.companyId, name: r.divisionName });
    }
  }
  return divisions;
}

/** Default scope for a non-admin (auditor) user until it comes from AuthService. */
export const REPORT_FILES_DEFAULT_COMPANY_ID: string = REPORTS_LIST_STATIC_COMPANIES[0]?.id ?? '';

/** Statuses listed on Download / Upload Reports. Uploading a file moves Published → Final. */
const REPORT_FILE_STATUSES: readonly string[] = [ReportStatuses.Published, ReportStatuses.Final];

/**
 * Published and Final reports mapped to the download/upload row shape, most
 * recently published first. A report only reaches Download / Upload Reports
 * once it is published from the Publish Reports page.
 */
export function loadReportFiles(companyId: string | null = null): ReportFileItem[] {
  return AUDIT_REPORTS
    .filter(r => REPORT_FILE_STATUSES.includes(r.status) && (companyId == null || r.companyId === companyId))
    .slice()
    .sort((a, b) => publishedTime(b) - publishedTime(a))
    .map(toReportFileItem);
}

/** Display name for a company id, falling back to the id itself. */
export function reportFileCompanyLabel(companyId: string): string {
  return reportFileCompanyOptions().find(o => o.value === companyId)?.label ?? companyId;
}

/** Statuses listed on Admin > Review Draft Reports. */
const DRAFT_REVIEW_STATUSES: readonly string[] = [
  ReportStatuses.Draft,
  ReportStatuses.Reopened,
  ReportStatuses.InReview,
];

/**
 * Every Generate Reports (Final Report) entry - seed data and reports created
 * at runtime - whose status is Draft, Reopened or In Review (awaiting review).
 * Feeds Admin > Review Draft Reports. Newest first.
 */
export function loadDraftReviewReports(): AuditReportEntry[] {
  return AUDIT_REPORTS
    .filter(r => DRAFT_REVIEW_STATUSES.includes(r.status))
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Approved reports that are ready to publish - feeds the Publish Reports page.
 * Once published they move to the Published status and drop off this list.
 * Most recently updated first.
 */
export function loadApprovedReports(companyId: string | null = null): AuditReportEntry[] {
  return AUDIT_REPORTS
    .filter(r => r.status === ReportStatuses.Approved && (companyId == null || r.companyId === companyId))
    .slice()
    .sort((a, b) => new Date(b.updatedDate).getTime() - new Date(a.updatedDate).getTime());
}

/** Years present in the report list plus the current year, newest first. */
export function reportFileYearOptions(): { label: string; value: number }[] {
  const years = new Set<number>([new Date().getFullYear()]);
  for (const r of AUDIT_REPORTS) years.add(new Date(r.createdDate).getFullYear());
  return Array.from(years).sort((a, b) => b - a).map(y => ({ label: `${y}`, value: y }));
}

function publishedTime(r: AuditReportEntry): number {
  return new Date(r.publishedDate || r.updatedDate).getTime();
}

function toReportFileItem(r: AuditReportEntry): ReportFileItem {
  return {
    id: r.id,
    name: r.reportTitle,
    divisionLabel: r.divisionName,
    divisionId: r.divisionCode,
    companyId: r.companyId,
    reportType: r.reportPeriod,
    // Yearly period zones are 'Y<year>' in the Final Report list; here the
    // year has its own filter, so a yearly report has no separate period.
    period: r.reportPeriod === ReportPeriods.Yearly ? '' : r.periodZone,
    year: new Date(r.createdDate).getFullYear(),
    generatedDate: new Date(r.createdDate),
    lastUpdated: new Date(r.updatedDate),
    source: r,
  };
}
