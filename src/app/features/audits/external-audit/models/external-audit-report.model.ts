import type { ReportPeriod } from '@/app/features/audits/audit-report/final-report/models/final-report-static-data.model';

export type { ReportPeriod };

export type ExternalAuditType =
  | 'statutory'
  | 'tax'
  | 'regulatory'
  | 'iso_certification'
  | 'forensic'
  | 'financial_statement'
  | 'compliance'
  | 'it_security'
  | 'operational'
  | 'specialized'
  | 'other';

export type ExternalAuditOpinion =
  | 'unqualified'
  | 'qualified'
  | 'adverse'
  | 'disclaimer'
  | 'not_applicable';

export interface ExternalAuditReport {
  id: string;
  title: string;
  companyId: string;
  divisionId: string | null;
  auditFirm: string;
  /** Lead auditor / engagement partner who signed the report. */
  leadAuditor: string;
  auditType: ExternalAuditType;
  /** Audit opinion / outcome; null when not recorded. */
  auditOpinion: ExternalAuditOpinion | null;
  /** Scope / areas covered, as stated in the external report (free text). */
  auditScope?: string;
  /** Same report types as the Generate Report page: monthly | quarterly | half_yearly | yearly. */
  reportPeriod: ReportPeriod;
  /** First day of the period the audit covers. */
  auditPeriodFrom: Date;
  /** Last day of the period the audit covers; on or after auditPeriodFrom. */
  auditPeriodTo: Date;
  reportDate: Date;
  uploadedBy: string;
  uploadedDate: Date;
  fileName: string;
  /** Present only for files uploaded in this session; seed rows have no file. */
  file?: File;
  remarks?: string;
  /** False when the report has been deactivated from the list. */
  isActive: boolean;
}

/** Returned by the upload drawer when the user submits; null when dismissed. */
export type ExternalAuditReportUploadResult = Omit<ExternalAuditReport, 'id' | 'uploadedBy' | 'uploadedDate' | 'isActive'>;

export const ExternalAuditDrawerModes = {
  Upload: 'upload',
  Edit: 'edit',
} as const;
export type ExternalAuditDrawerMode = typeof ExternalAuditDrawerModes[keyof typeof ExternalAuditDrawerModes];

/** Payload for the upload / edit drawer. Omitted (or Upload mode) opens a blank upload form. */
export interface ExternalAuditReportDrawerData {
  mode: ExternalAuditDrawerMode;
  /** The report being edited (Edit mode only). */
  report?: ExternalAuditReport;
}

/** Payload for the read-only report view drawer. */
export interface ExternalAuditReportViewDrawerData {
  report: ExternalAuditReport;
}

export interface ExternalAuditSelectOption<T = string | number> {
  label: string;
  value: T;
}
