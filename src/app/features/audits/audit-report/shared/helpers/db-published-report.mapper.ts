import { environment } from '@/app/environments/environment';
import { ReportStatuses } from '@/app/features/audits/audit-report/final-report/constants/final-report.constants';
import { mapDbApprovedReport } from '@/app/features/audits/audit-report/publish-report/helpers/db-approved-report.mapper';
import { PUBLISH_REPORT_NO_DATA } from '@/app/features/audits/audit-report/publish-report/constants/publish-report.constants';
import type { ReportFileItem, ReportFileType } from '@/app/features/audits/audit-report/shared/report-files.data';
import { DbReportStatus, type DbReportListItem } from '@/app/features/audits/audit-report/shared/services/report-list.service';

/** Shown for fields the database report does not have (company, division, period, ...). */
export const DB_REPORT_NO_DATA = PUBLISH_REPORT_NO_DATA;

/**
 * Maps one Published / Final database report (GET /Audit/reports/published)
 * onto the Download / Upload Reports row shape. The Reports table has no
 * company, division or period, so those are "_" and the filters are hidden in
 * database mode. Download links:
 *  - generated: GET /Audit/generateReport/{id} (always)
 *  - corrected: GET /Audit/reports/{id}/corrected-report (Final reports only)
 */
export function mapDbPublishedReport(item: DbReportListItem): ReportFileItem {
  const publishedAt = item.publishedAt ?? item.updatedAt ?? item.createdAt;
  const isFinal = item.status === DbReportStatus.Final;

  const source = {
    ...mapDbApprovedReport(item),
    status: isFinal ? ReportStatuses.Final : ReportStatuses.Published,
    generatedFileUrl: `${environment.apiBaseUrl}/Audit/generateReport/${item.reportId}`,
    correctedFileUrl: isFinal ? `${environment.apiBaseUrl}/Audit/reports/${item.reportId}/corrected-report` : undefined,
    publishNotes: item.publishNotes ?? undefined,
    signOffNotes: item.signOffNotes ?? undefined,
    publishedDate: publishedAt.slice(0, 10),
  };

  return {
    id: `${item.reportId}`,
    name: item.reportName,
    divisionLabel: DB_REPORT_NO_DATA,
    divisionId: DB_REPORT_NO_DATA,
    companyId: DB_REPORT_NO_DATA,
    reportType: DB_REPORT_NO_DATA as ReportFileType,
    period: '',
    year: new Date(publishedAt).getFullYear(),
    generatedDate: new Date(publishedAt),
    lastUpdated: new Date(item.updatedAt ?? publishedAt),
    source,
  };
}
