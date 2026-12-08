/* ── Display labels & tag severities for division values ─────────────────
 * Keys are the stored values from division.constants.ts. Text is kept exactly
 * as it was inline in the components (e.g. the profile uses the short
 * 'Rep. Office' / 'UAE' forms, the listing uses the full ones).
 */

export type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

export const DIVISION_STATUS_LABELS: Record<string, string> = {
  active: $localize`:@@common.active:Active`,
  inactive: $localize`:@@common.inactive:Inactive`,
};

/** Full labels — used on the listing page. */
export const DIVISION_TYPE_LABELS: Record<string, string> = {
  head_office: $localize`:@@audit.divisionOrganization.headOffice:Head Office`,
  branch: $localize`:@@audit.divisionOrganization.branch:Branch`,
  department: $localize`:@@audit.divisionOrganization.department:Department`,
  representative_office: $localize`:@@audit.divisionOrganization.representativeOffice:Representative Office`,
  warehouse: $localize`:@@audit.divisionOrganization.warehouse:Warehouse`,
  factory: $localize`:@@audit.divisionOrganization.factory:Factory`,
  project_office: $localize`:@@audit.divisionOrganization.projectOffice:Project Office`,
  subsidiary: $localize`:@@audit.divisionOrganization.subsidiary:Subsidiary`,
};

/** Short labels — used on the profile drawer. */
export const DIVISION_TYPE_SHORT_LABELS: Record<string, string> = {
  ...DIVISION_TYPE_LABELS,
  representative_office: $localize`:@@audit.divisionOrganization.repOffice:Rep. Office`,
};

export const DIVISION_COUNTRY_SHORT_LABELS: Record<string, string> = {
  ae: 'UAE',
  sa: $localize`:@@audit.divisionOrganization.saudiArabia:Saudi Arabia`,
  bh: $localize`:@@audit.divisionOrganization.bahrain:Bahrain`,
  kw: $localize`:@@audit.divisionOrganization.kuwait:Kuwait`,
};

export const DIVISION_EMIRATE_LABELS: Record<string, string> = {
  dubai: $localize`:@@audit.divisionOrganization.dubai:Dubai`,
  abudhabi: $localize`:@@audit.divisionOrganization.abuDhabi:Abu Dhabi`,
  sharjah: $localize`:@@audit.divisionOrganization.sharjah:Sharjah`,
  fujairah: $localize`:@@audit.divisionOrganization.fujairah:Fujairah`,
  rak: $localize`:@@audit.divisionOrganization.rasAlKhaimah:Ras Al Khaimah`,
  ajman: $localize`:@@audit.divisionOrganization.ajman:Ajman`,
  ummalquwain: $localize`:@@audit.divisionOrganization.ummAlQuwain:Umm Al Quwain`,
  khorfakkan: $localize`:@@audit.divisionOrganization.khorfakkan:Khorfakkan`,
  riyadh: $localize`:@@audit.divisionOrganization.riyadhProvince:Riyadh Province`,
  makkah: $localize`:@@audit.divisionOrganization.makkahProvince:Makkah Province`,
  eastern: $localize`:@@audit.divisionOrganization.easternProvince:Eastern Province`,
  tabuk: $localize`:@@audit.divisionOrganization.tabukProvince:Tabuk Province`,
  madinah: $localize`:@@audit.divisionOrganization.madinahProvince:Al Madinah Province`,
  capital: $localize`:@@audit.divisionOrganization.capital:Capital`,
  southern: $localize`:@@audit.divisionOrganization.southern:Southern`,
  muharraq: $localize`:@@audit.divisionOrganization.muharraq:Muharraq`,
  central: $localize`:@@audit.divisionOrganization.central:Central`,
  northern: $localize`:@@audit.divisionOrganization.northern:Northern`,
  hawalli: $localize`:@@audit.divisionOrganization.hawalli:Hawalli`,
  jahra: $localize`:@@audit.divisionOrganization.jahra:Jahra`,
  ahmadi: $localize`:@@audit.divisionOrganization.ahmadi:Ahmadi`,
  farwaniya: $localize`:@@audit.divisionOrganization.farwaniya:Farwaniya`,
  mubarak: $localize`:@@audit.divisionOrganization.mubarakAlKabeer:Mubarak Al-Kabeer`,
};

export const DIVISION_RISK_RATING_LABELS: Record<string, string> = {
  low: $localize`:@@common.low:Low`,
  medium: $localize`:@@common.medium:Medium`,
  high: $localize`:@@common.high:High`,
  critical: $localize`:@@common.critical:Critical`,
};

export const DIVISION_RISK_RATING_SEVERITY: Record<string, TagSeverity> = {
  low: 'success',
  medium: 'warn',
  high: 'danger',
};

export const DIVISION_RISK_STATUS_LABELS: Record<string, string> = {
  open: $localize`:@@common.open:Open`,
  closed: $localize`:@@common.closed:Closed`,
  monitored: $localize`:@@audit.divisionOrganization.monitored:Monitored`,
};

export const DIVISION_AUDIT_STATUS_LABELS: Record<string, string> = {
  completed: $localize`:@@common.completed:Completed`,
  in_progress: $localize`:@@common.inProgress:In Progress`,
  planned: $localize`:@@audit.divisionOrganization.planned:Planned`,
  not_planned: $localize`:@@audit.divisionOrganization.notPlanned:Not Planned`,
  pending_review: $localize`:@@common.pendingReview:Pending Review`,
  approved: $localize`:@@common.approved:Approved`,
  rejected: $localize`:@@common.rejected:Rejected`,
};

export const DIVISION_AUDIT_STATUS_SEVERITY: Record<string, TagSeverity> = {
  completed: 'success',
  in_progress: 'info',
  planned: 'warn',
  not_planned: 'secondary',
  pending_review: 'warn',
  approved: 'success',
  rejected: 'danger',
};

export const DIVISION_SECTOR_LABELS: Record<string, string> = {
  professional_services: $localize`:@@audit.divisionOrganization.professionalServices:Professional Services`,
  financial_services: $localize`:@@audit.divisionOrganization.financialServices:Financial Services`,
  retail: $localize`:@@audit.divisionOrganization.retail:Retail`,
  manufacturing: $localize`:@@audit.divisionOrganization.manufacturing:Manufacturing`,
  technology: $localize`:@@audit.divisionOrganization.technology:Technology`,
  healthcare: $localize`:@@audit.divisionOrganization.healthcare:Healthcare`,
};

export const DIVISION_DRAWER_TITLES = {
  view: $localize`:@@audit.divisionOrganization.viewDivisionDetails:View Division Details`,
  edit: $localize`:@@audit.divisionOrganization.updateCompanyDivision:Update Company Division`,
  add: $localize`:@@audit.divisionOrganization.addCompanyDivision:Add Company Division`,
} as const;

export const DIVISION_DRAWER_SUBTITLES = {
  view: $localize`:@@audit.divisionOrganization.viewSubtitle:Read-only view of all division information`,
  edit: $localize`:@@audit.divisionOrganization.editSubtitle:Edit and update division details below`,
  add: $localize`:@@audit.divisionOrganization.addSubtitle:Fill in the details below to create a new division`,
} as const;

export const subDivisionFallbackName = (index: number): string => {
  const number = index + 1;
  return $localize`:@@audit.divisionOrganization.subDivisionFallback:Sub-Division ${number}:NUMBER:`;
};