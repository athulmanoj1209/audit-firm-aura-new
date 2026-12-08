import type { AuditReportEntry } from '@/app/features/audits/audit-report/final-report/models/final-report-list.model';

/** Payload passed into the Publish Report drawer. */
export interface PublishReportDrawerData {
  report: AuditReportEntry;
}

/** Returned by the drawer once the user has confirmed sign-off and publishing. */
export interface PublishReportResult {
  reportId: string;
  publishNotes: string;
  signOffNotes: string;
}
