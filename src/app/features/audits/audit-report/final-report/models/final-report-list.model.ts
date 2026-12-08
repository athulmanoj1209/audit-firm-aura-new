import type { AuditType, ReportPeriod, ReportStatus, ReportTemplateInfo } from './final-report-static-data.model';

// Shape of the flat list entries reports-lists.ts builds from the static seed trees.

export interface AuditReportEntry {
  id: string;
  companyId: string;
  divisionName: string;
  divisionCode: string;
  /** ISO timestamp — drives newest-first ordering (see applyFilters()). */
  createdAt: string;
  reportTitle: string;
  auditType: AuditType;
  status: ReportStatus;
  createdDate: string;
  updatedDate: string;
  leadAuditor: string;
  reportPeriod: ReportPeriod;
  /** Specific instance within reportPeriod - 'Q1'..'Q4', 'M1'..'M12', 'H1'/'H2', or '' for yearly. */
  periodZone: string;
  /** Who first published this report. */
  publishedByName: string;
  publishedByRole: string;
  /** Who this report is assigned to for review. */
  reviewerName: string;
  reviewerRole: string;
  /** The template this report was generated from - see report-template/list/report-template-list.component.ts. */
  template: ReportTemplateInfo;
  /** Absolute URL of the file produced by the report editor's generation run, when this report was generated there. */
  generatedFileUrl?: string;
  /** Corrected version uploaded from the Upload Reports page - served by Download Reports' "corrected" action. */
  correctedFile?: File;
  /** Database reports: download URL of the uploaded corrected report (set only when the report is Final). */
  correctedFileUrl?: string;
  /** True for reports created at runtime (Final Report "Add Report" drawer or the report
   *  editor's generation run) - these are listed on Admin > Review Draft Reports. */
  isNewlyCreated?: boolean;
  /** Database reportId (Reports table) - set once the report editor creates the
   *  report for a newly created entry; "View Report" then reopens that report. */
  backendReportId?: number;
  /** Audit plan (AuditPlanListStore) the report belongs to - picked in the Add/Edit drawer. */
  auditPlanId?: string;
  auditPlanName?: string;
  /** Set when an Approved report is published from the Publish Reports page. */
  publishNotes?: string;
  /** Entered with the publish notes on the Sign-off and Publish page. */
  signOffNotes?: string;
  publishedDate?: string;
  /** In Review reports only - true once a reviewer has opened the report from
   *  Admin > Review Draft Reports (shown there as "Review In Progress"). */
  reviewInProgress?: boolean;
}
