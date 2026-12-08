import type { AuditReportEntry } from '@/app/features/audits/audit-report/final-report/models/final-report-list.model';
import type { AuditType, ReportPeriod } from '@/app/features/audits/audit-report/final-report/models/final-report-static-data.model';
import { ReportStatuses } from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';
import { ReportTemplateStatuses } from '@/app/features/audits/audit-report/report-template/constants/report-template.constants';
import type { DbReportListItem } from '@/app/features/audits/audit-report/shared/services/report-list.service';
import { PUBLISH_REPORT_NO_DATA } from '../constants/publish-report.constants';

const NO_DATA = PUBLISH_REPORT_NO_DATA;

/** 'YYYY-MM-DD' - the date format the static entries use. */
function toDay(iso: string | null | undefined): string {
  return iso ? iso.slice(0, 10) : NO_DATA;
}

/**
 * Maps one database report (GET /Audit/reports/approved) onto the static
 * AuditReportEntry shape, so the Publish Reports cards / rows / drawer are
 * reused as they are. Fields the database does not have (company, division,
 * audit type, period, roles, ...) are shown as "_".
 */
export function mapDbApprovedReport(item: DbReportListItem): AuditReportEntry {
  // Every reviewer of the chain, level order: "Bob Smith (L1) · Emma Clarke (L2)".
  const reviewers = [...item.reviewers]
    .sort((a, b) => a.levelNumber - b.levelNumber)
    .map(r => `${r.auditorName} (L${r.levelNumber})`)
    .join(' · ');

  return {
    id: `${item.reportId}`,
    backendReportId: item.reportId,
    companyId: NO_DATA,
    divisionName: NO_DATA,
    divisionCode: NO_DATA,
    createdAt: item.createdAt,
    reportTitle: item.reportName,
    auditType: NO_DATA as AuditType,
    status: ReportStatuses.Approved,
    createdDate: toDay(item.createdAt),
    // Approving is the report's last change before publishing.
    updatedDate: toDay(item.updatedAt ?? item.createdAt),
    leadAuditor: item.leadReportAuditorName ?? NO_DATA,
    reportPeriod: NO_DATA as ReportPeriod,
    periodZone: '',
    // Shown as "Prepared By" in the drawer.
    publishedByName: item.preparedByName || NO_DATA,
    publishedByRole: NO_DATA,
    reviewerName: reviewers || NO_DATA,
    reviewerRole: NO_DATA,
    template: {
      templateId: item.placeholderTemplateId,
      templateName: item.templateName || NO_DATA,
      templateDescription: NO_DATA,
      industryType: NO_DATA,
      templateFileName: NO_DATA,
      submittedByName: NO_DATA,
      submittedByRole: NO_DATA,
      status: ReportTemplateStatuses.Active,
    },
  };
}
