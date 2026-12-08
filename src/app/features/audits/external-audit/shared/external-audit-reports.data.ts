// Shared in-memory store for the External Audit list and upload pages.
// Uploading a report adds it here, so the list shows it straight away.
// TODO: replace with an ExternalAuditReportService once the API is available.

import {
  reportFileCompanyOptions,
  reportFileDivisions,
} from '@/app/features/audits/audit-report/shared/report-files.data';
import type { ExternalAuditReport, ExternalAuditSelectOption } from '../models/external-audit-report.model';

const companies = reportFileCompanyOptions();
const divisions = reportFileDivisions();

const firstCompanyId = companies[0]?.value ?? '';
const secondCompanyId = companies[1]?.value ?? firstCompanyId;
const firstDivisionOf = (companyId: string): string | null =>
  divisions.find(d => d.companyId === companyId)?.id ?? null;

const currentYear = new Date().getFullYear();

const EXTERNAL_AUDIT_REPORTS: ExternalAuditReport[] = [
  {
    id: 'EXT-0001',
    title: 'Statutory Audit Report',
    companyId: firstCompanyId,
    divisionId: null,
    auditFirm: 'Global Assurance LLP',
    leadAuditor: 'Sarah Thomas',
    auditType: 'statutory',
    auditOpinion: 'unqualified',
    reportPeriod: 'yearly',
    auditPeriodFrom: new Date(currentYear - 1, 0, 1),
    auditPeriodTo: new Date(currentYear - 1, 11, 31),
    reportDate: new Date(currentYear, 2, 28),
    uploadedBy: 'Admin',
    uploadedDate: new Date(currentYear, 3, 2),
    fileName: 'statutory-audit-report.docx',
    remarks: 'Unqualified opinion.',
    isActive: true,
  },
  {
    id: 'EXT-0002',
    title: 'VAT Compliance Audit',
    companyId: firstCompanyId,
    divisionId: firstDivisionOf(firstCompanyId),
    auditFirm: 'TaxCheck Partners',
    leadAuditor: 'Rahul Menon',
    auditType: 'tax',
    auditOpinion: 'qualified',
    reportPeriod: 'quarterly',
    auditPeriodFrom: new Date(currentYear - 1, 9, 1),
    auditPeriodTo: new Date(currentYear - 1, 11, 31),
    reportDate: new Date(currentYear, 4, 15),
    uploadedBy: 'Admin',
    uploadedDate: new Date(currentYear, 4, 18),
    fileName: 'vat-compliance-audit.docx',
    isActive: true,
  },
  {
    id: 'EXT-0003',
    title: 'ISO 27001 Surveillance Audit',
    companyId: secondCompanyId,
    divisionId: firstDivisionOf(secondCompanyId),
    auditFirm: 'CertifyPro International',
    leadAuditor: 'Ahmed Al Mansoori',
    auditType: 'iso_certification',
    auditOpinion: 'not_applicable',
    reportPeriod: 'half_yearly',
    auditPeriodFrom: new Date(currentYear, 0, 1),
    auditPeriodTo: new Date(currentYear, 5, 30),
    reportDate: new Date(currentYear, 6, 10),
    uploadedBy: 'Admin',
    uploadedDate: new Date(currentYear, 6, 12),
    fileName: 'iso-27001-surveillance.docx',
    remarks: 'Two minor non-conformities raised.',
    isActive: true,
  },
];

export function loadExternalAuditReports(): ExternalAuditReport[] {
  return EXTERNAL_AUDIT_REPORTS
    .slice()
    .sort((a, b) => b.uploadedDate.getTime() - a.uploadedDate.getTime());
}

export function addExternalAuditReport(report: Omit<ExternalAuditReport, 'id' | 'isActive'>): ExternalAuditReport {
  const nextNumber = EXTERNAL_AUDIT_REPORTS.length + 1;
  const created: ExternalAuditReport = { ...report, id: `EXT-${String(nextNumber).padStart(4, '0')}`, isActive: true };
  EXTERNAL_AUDIT_REPORTS.push(created);
  return created;
}

/** Applies the edited fields to the stored report; returns the updated report, or null if not found. */
export function updateExternalAuditReport(
  id: string,
  changes: Partial<Omit<ExternalAuditReport, 'id'>>,
): ExternalAuditReport | null {
  const target = EXTERNAL_AUDIT_REPORTS.find(r => r.id === id);
  if (!target) return null;
  Object.assign(target, changes);
  return target;
}

/** Flips the report between active and inactive; returns the new state, or null if not found. */
export function toggleExternalAuditReportActive(id: string): boolean | null {
  const target = EXTERNAL_AUDIT_REPORTS.find(r => r.id === id);
  if (!target) return null;
  target.isActive = !target.isActive;
  return target.isActive;
}

export function externalAuditCompanyOptions(): ExternalAuditSelectOption<string>[] {
  return companies;
}

export function externalAuditDivisionOptions(companyId: string | null): ExternalAuditSelectOption<string>[] {
  return divisions
    .filter(d => companyId == null || d.companyId === companyId)
    .map(d => ({ label: d.name, value: d.id }));
}

export function externalAuditCompanyLabel(companyId: string): string {
  return companies.find(c => c.value === companyId)?.label ?? companyId;
}

export function externalAuditDivisionLabel(divisionId: string | null): string {
  if (divisionId == null) return $localize`:@@audit.externalAudit.companyWideLabel:Company-wide`;
  return divisions.find(d => d.id === divisionId)?.name ?? divisionId;
}
