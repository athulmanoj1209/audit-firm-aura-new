import type { AuditReportEntry } from './final-report-list.model';
import type { AuditType, ReportPeriod } from './final-report-static-data.model';
import type { FinalReportDrawerMode } from '../constants/final-report.constants';

/** Subset of AuditReportEntry needed to prefill the Add/Edit Report form when editing. */
export interface FinalReportEditData {
  id: string;
  companyId: string;
  divisionCode: string;
  auditType: AuditType;
  createdDate: string;
  reportPeriod: ReportPeriod;
  periodZone: string;
  leadAuditor: string;
  /** Real backend template id (AuditReportRecord.template.templateId) - the reliable
   *  way to resolve the report's template. Null for reports whose template was never
   *  actually uploaded (seed data, or no template picked when the report was made). */
  templateId: number | null;
  /** Fallback for that legacy/seed case, where templateId is null but the record
   *  still carries the original template's file name to match against. */
  templateFileName?: string;
  /** True for reports added via "Add Report" - only these load a real database report. */
  isNewlyCreated?: boolean;
  /** Database reportId, once the report editor has created it. */
  backendReportId?: number;
  /** Audit plan already linked to the report (kept as an option even if it is now closed). */
  auditPlanId?: string;
}

export interface FinalReportDrawerData {
  mode?: FinalReportDrawerMode;
  report?: FinalReportEditData;
}

export interface FinalReportResult {
  companyId: string;
  divisionCode: string;
  divisionName: string;
  auditType: AuditType;
  reportId: string;
  reportYear: number;
  reportPeriod: ReportPeriod;
  periodZone: string;
  leadAuditorId: string;
  leadAuditor: string;
  templateId: string | null;
  auditPlanId: string;
  auditPlanName: string;
}

export interface FinalReportProfileDrawerData {
  report: AuditReportEntry;
}
