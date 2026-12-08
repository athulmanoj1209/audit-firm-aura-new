import type {
  ExternalAuditOpinion,
  ExternalAuditSelectOption,
  ExternalAuditType,
  ReportPeriod,
} from '../models/external-audit-report.model';
import {
  REPORT_PERIOD_LABELS,
  REPORT_PERIOD_OPTIONS,
} from '@/app/features/audits/audit-report/final-report/constants/final-report-labels.constants';

/** Report types — same list as the Generate Report "Add Report" drawer. */
export const EXTERNAL_AUDIT_REPORT_TYPE_OPTIONS = REPORT_PERIOD_OPTIONS;

export function externalAuditReportTypeLabel(period: ReportPeriod): string {
  return REPORT_PERIOD_LABELS[period] ?? period;
}

/** Midnight of the given date, so date-only comparisons ignore the time part. */
export function externalAuditStartOfDay(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export const EXTERNAL_AUDIT_TYPE_OPTIONS: ExternalAuditSelectOption<ExternalAuditType>[] = [
  { label: $localize`:@@audit.externalAudit.typeStatutory:Statutory Audit`, value: 'statutory' },
  { label: $localize`:@@audit.externalAudit.typeTax:Tax Audit`, value: 'tax' },
  { label: $localize`:@@audit.externalAudit.typeRegulatory:Regulatory Audit`, value: 'regulatory' },
  { label: $localize`:@@audit.externalAudit.typeIso:ISO Certification`, value: 'iso_certification' },
  { label: $localize`:@@audit.externalAudit.typeForensic:Forensic Audit`, value: 'forensic' },
  { label: $localize`:@@audit.externalAudit.typeFinancialStatement:Financial Statement Audit`, value: 'financial_statement' },
  { label: $localize`:@@audit.externalAudit.typeCompliance:Compliance Audit`, value: 'compliance' },
  { label: $localize`:@@audit.externalAudit.typeItSecurity:Information Systems / IT & Security Audit`, value: 'it_security' },
  { label: $localize`:@@audit.externalAudit.typeOperational:Operational Audit`, value: 'operational' },
  { label: $localize`:@@audit.externalAudit.typeSpecialized:Specialized Audits (Cost, Secretarial, or Construction)`, value: 'specialized' },
  { label: $localize`:@@audit.externalAudit.typeOther:Other`, value: 'other' },
];

export function externalAuditTypeLabel(type: ExternalAuditType): string {
  return EXTERNAL_AUDIT_TYPE_OPTIONS.find(o => o.value === type)?.label ?? type;
}

export const EXTERNAL_AUDIT_OPINION_OPTIONS: ExternalAuditSelectOption<ExternalAuditOpinion>[] = [
  { label: $localize`:@@audit.externalAudit.opinionUnqualified:Unqualified (Clean)`, value: 'unqualified' },
  { label: $localize`:@@audit.externalAudit.opinionQualified:Qualified`, value: 'qualified' },
  { label: $localize`:@@audit.externalAudit.opinionAdverse:Adverse`, value: 'adverse' },
  { label: $localize`:@@audit.externalAudit.opinionDisclaimer:Disclaimer of Opinion`, value: 'disclaimer' },
  { label: $localize`:@@audit.externalAudit.opinionNotApplicable:Not Applicable`, value: 'not_applicable' },
];

export function externalAuditOpinionLabel(opinion: ExternalAuditOpinion | null): string {
  if (!opinion) return '—';
  return EXTERNAL_AUDIT_OPINION_OPTIONS.find(o => o.value === opinion)?.label ?? opinion;
}

export const EXTERNAL_AUDIT_ACCEPTED_FILES = '.pdf,.doc,.docx,.xls,.xlsx';
export const EXTERNAL_AUDIT_MAX_FILE_SIZE_MB = 20;

export const EXTERNAL_AUDIT_PAGE_SIZE = 12;
export const EXTERNAL_AUDIT_ROWS_PER_PAGE_OPTIONS = [12, 24, 48];

export const EXTERNAL_AUDIT_MESSAGES = {
  Uploaded: (title: string) => $localize`:@@audit.externalAudit.reportUploaded:"${title}:title:" uploaded successfully.`,
  Updated: (title: string) => $localize`:@@audit.externalAudit.reportUpdated:"${title}:title:" updated successfully.`,
  Activated: (title: string) => $localize`:@@audit.externalAudit.reportActivated:"${title}:title:" activated.`,
  Deactivated: (title: string) => $localize`:@@audit.externalAudit.reportDeactivated:"${title}:title:" deactivated.`,
};

/** Toast titles — same as the Generate Report page. */
export const EXTERNAL_AUDIT_TOAST_TITLES = {
  Updated: $localize`:@@audit.auditReport.toastUpdatedTitle:Report updated`,
  Activated: $localize`:@@audit.auditReport.toastActivatedTitle:Report activated`,
  Deactivated: $localize`:@@audit.auditReport.toastDeactivatedTitle:Report deactivated`,
} as const;

/** Form validation messages for the upload drawer. */
export const EXTERNAL_AUDIT_ERROR_MESSAGES = {
  Required: $localize`:@@audit.externalAudit.fieldRequired:This field is required.`,
  MaxLength: (max: number) => $localize`:@@audit.externalAudit.fieldMaxLength:Must be at most ${max}:max: characters.`,
  FutureDate: $localize`:@@audit.externalAudit.dateInFuture:Date cannot be in the future.`,
  PeriodToBeforeFrom: $localize`:@@audit.externalAudit.periodToBeforeFrom:Audit period end must be on or after the start date`,
  ReportBeforePeriodEnd: $localize`:@@audit.externalAudit.reportBeforePeriodEnd:Report date must be on or after the audit period end`,
  Invalid: $localize`:@@audit.externalAudit.invalidValue:Invalid value.`,
} as const;

/** Same drawer size / shape as the Generate Report "Add Report" drawer. */
export const EXTERNAL_AUDIT_DRAWER = {
  Width: '700px',
  StyleClass: 'rounded-tl-[35px] rounded-bl-[35px]',
  /** Read-only view drawer — same size / shape as the Generate Report profile drawer. */
  ViewWidth: '760px',
  ViewStyleClass: 'rounded-tl-[35px] rounded-bl-[35px] final-report-profile-drawer',
} as const;
