import { DRAFT_REPORT_STATUSES, DraftReportStatus } from "./draft-report-requests.constants";

export const DRAFT_REPORT_REQUEST_LABELS = {
  TotalDrafts: 'Total Drafts', AwaitingReview: 'Awaiting Review', Reopened: 'Reopened',
  ClearFilters: 'Clear filters', NoMatchingReports: 'No draft reports match your filters.',
  InProgress: 'In Progress', PendingReview: 'Pending Review',
  ReportType: 'Report Type', Year: 'Year', PreparedBy: 'Prepared By'
} as const;

export const DRAFT_REPORT_STATUS_LABELS: Record<DraftReportStatus, string> = {
  [DRAFT_REPORT_STATUSES.InReview]: $localize`:@@audit.auditReport.inReview:In Review`,
  [DRAFT_REPORT_STATUSES.ReviewInProgress]: $localize`:@@admin.draftReportRequests.reviewInProgress:Review In Progress`,
};

export const DRAFT_REPORT_REQUEST_REPORT_TYPE_LABELS: Record<string, string> = {
  Weekly: $localize`:@@admin.draftReportRequests.weekly:Weekly`,
  Monthly: $localize`:@@admin.draftReportRequests.monthly:Monthly`,
  Quarterly: $localize`:@@admin.draftReportRequests.quarterly:Quarterly`,
  'Half Yearly': $localize`:@@audit.auditReport.halfYearly:Half Yearly`,
  Yearly: $localize`:@@admin.draftReportRequests.yearly:Yearly`,
};

