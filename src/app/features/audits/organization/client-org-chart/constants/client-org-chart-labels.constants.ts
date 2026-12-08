/* ── Display labels, tag severities & filter options for the org chart ────
 * Text is kept exactly as it was inline in the component — some labels
 * differ slightly from other modules on purpose (e.g. 'SubDivisional',
 * 'Rep. Office'), so they are kept here rather than imported.
 */

export type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

export const ORG_RISK_RATING_LABELS: Record<string, string> = {
  low: $localize`:@@common.low:Low`,
  medium: $localize`:@@common.medium:Medium`,
  high: $localize`:@@common.high:High`,
};

/* ── Filters ──────────────────────────────────────────────────────────── */

export const ORG_CHART_COUNTRY_OPTIONS: { label: string; value: string | null }[] = [
  { label: $localize`:@@audit.clientOrgChart.allRegions:All Regions`, value: null },
  { label: $localize`:@@audit.clientOrgChart.unitedArabEmirates:United Arab Emirates`, value: 'ae' },
  { label: $localize`:@@audit.clientOrgChart.saudiArabia:Saudi Arabia`, value: 'sa' },
  { label: $localize`:@@audit.clientOrgChart.bahrain:Bahrain`, value: 'bh' },
  { label: $localize`:@@audit.clientOrgChart.kuwait:Kuwait`, value: 'kw' },
];

/* ── Node labels ──────────────────────────────────────────────────────── */

export const ORG_STATUS_LABELS: Record<string, string> = {
  active: $localize`:@@common.active:Active`,
  inactive: $localize`:@@common.inactive:Inactive`,
};

export const ORG_SCOPE_TYPE_LABELS: Record<string, string> = {
  subDivisional: $localize`:@@audit.clientOrgChart.subDivisional:SubDivisional`,
  functional: $localize`:@@audit.clientOrgChart.functional:Functional`,
  independent: $localize`:@@audit.clientOrgChart.independent:Independent`,
};

export const ORG_AUDIT_FREQUENCY_LABELS: Record<string, string> = {
  quarterly: $localize`:@@audit.clientOrgChart.quarterly:Quarterly`,
  annually: $localize`:@@audit.clientOrgChart.annually:Annually`,
  monthly: $localize`:@@audit.clientOrgChart.monthly:Monthly`,
};

export const ORG_MODE_OF_AUDIT_LABELS: Record<string, string> = {
  full: $localize`:@@audit.clientOrgChart.full:Full`,
  limited: $localize`:@@audit.clientOrgChart.limited:Limited`,
  thematic: $localize`:@@audit.clientOrgChart.thematic:Thematic`,
  'follow-up': $localize`:@@audit.clientOrgChart.followUp:Follow-up`,
  continuous: $localize`:@@audit.clientOrgChart.continuous:Continuous`,
};

export const ORG_DIVISION_TYPE_LABELS: Record<string, string> = {
  head_office: $localize`:@@audit.clientOrgChart.headOffice:Head Office`,
  division: $localize`:@@common.division:Division`,
  branch: $localize`:@@audit.clientOrgChart.branch:Branch`,
  department: $localize`:@@audit.clientOrgChart.department:Department`,
  representative_office: $localize`:@@audit.clientOrgChart.repOffice:Rep. Office`,
  warehouse: $localize`:@@audit.clientOrgChart.warehouse:Warehouse`,
  factory: $localize`:@@audit.clientOrgChart.factory:Factory`,
  project_office: $localize`:@@audit.clientOrgChart.projectOffice:Project Office`,
  subsidiary: $localize`:@@audit.clientOrgChart.subsidiary:Subsidiary`,
};

export const ORG_AUDIT_STATUS_LABELS: Record<string, string> = {
  completed: $localize`:@@common.completed:Completed`,
  in_progress: $localize`:@@common.inProgress:In Progress`,
  planned: $localize`:@@audit.clientOrgChart.planned:Planned`,
  not_planned: $localize`:@@audit.clientOrgChart.notPlanned:Not Planned`,
};

export const ORG_AUDIT_STATUS_SEVERITY: Record<string, TagSeverity> = {
  completed: 'success',
  in_progress: 'info',
  planned: 'warn',
  not_planned: 'secondary',
};

export const ORG_RISK_STATUS_LABELS: Record<string, string> = {
  open: $localize`:@@common.open:Open`,
  closed: $localize`:@@common.closed:Closed`,
  monitored: $localize`:@@audit.clientOrgChart.monitored:Monitored`,
};

export const ORG_EMIRATE_STATE_LABELS: Record<string, string> = {
  dubai: $localize`:@@audit.clientOrgChart.dubai:Dubai`,
  abudhabi: $localize`:@@audit.clientOrgChart.abuDhabi:Abu Dhabi`,
  sharjah: $localize`:@@audit.clientOrgChart.sharjah:Sharjah`,
  fujairah: $localize`:@@audit.clientOrgChart.fujairah:Fujairah`,
  rak: $localize`:@@audit.clientOrgChart.rasAlKhaimah:Ras Al Khaimah`,
  ajman: $localize`:@@audit.clientOrgChart.ajman:Ajman`,
  ummalquwain: $localize`:@@audit.clientOrgChart.ummAlQuwain:Umm Al Quwain`,
  khorfakkan: $localize`:@@audit.clientOrgChart.khorfakkan:Khorfakkan`,
  riyadh: $localize`:@@audit.clientOrgChart.riyadhProvince:Riyadh Province`,
  makkah: $localize`:@@audit.clientOrgChart.makkahProvince:Makkah Province`,
  eastern: $localize`:@@audit.clientOrgChart.easternProvince:Eastern Province`,
  tabuk: $localize`:@@audit.clientOrgChart.tabukProvince:Tabuk Province`,
  madinah: $localize`:@@audit.clientOrgChart.madinahProvince:Al Madinah Province`,
  capital: $localize`:@@audit.clientOrgChart.capital:Capital`,
  southern: $localize`:@@audit.clientOrgChart.southern:Southern`,
  muharraq: $localize`:@@audit.clientOrgChart.muharraq:Muharraq`,
  central: $localize`:@@audit.clientOrgChart.central:Central`,
  northern: $localize`:@@audit.clientOrgChart.northern:Northern`,
  hawalli: $localize`:@@audit.clientOrgChart.hawalli:Hawalli`,
  jahra: $localize`:@@audit.clientOrgChart.jahra:Jahra`,
  ahmadi: $localize`:@@audit.clientOrgChart.ahmadi:Ahmadi`,
  farwaniya: $localize`:@@audit.clientOrgChart.farwaniya:Farwaniya`,
  mubarak: $localize`:@@audit.clientOrgChart.mubarakAlKabeer:Mubarak Al-Kabeer`,
};

/* ── Company profile drawer (built from the company record) ───────────── */

/** Keys are upper-case here — company records store the incorporation country as 'AE', 'SA'… */
export const ORG_COMPANY_COUNTRY_LABELS: Record<string, string> = {
  AE: $localize`:@@audit.clientOrgChart.unitedArabEmirates:United Arab Emirates`,
  SA: $localize`:@@audit.clientOrgChart.saudiArabia:Saudi Arabia`,
  BH: $localize`:@@audit.clientOrgChart.bahrain:Bahrain`,
  KW: $localize`:@@audit.clientOrgChart.kuwait:Kuwait`,
};

export const ORG_COMPANY_REGION_LABELS: Record<string, string> = {
  dubai: $localize`:@@audit.clientOrgChart.dubai:Dubai`,
  abudhabi: $localize`:@@audit.clientOrgChart.abuDhabi:Abu Dhabi`,
  sharjah: $localize`:@@audit.clientOrgChart.sharjah:Sharjah`,
  fujairah: $localize`:@@audit.clientOrgChart.fujairah:Fujairah`,
  rak: $localize`:@@audit.clientOrgChart.rasAlKhaimah:Ras Al Khaimah`,
  ajman: $localize`:@@audit.clientOrgChart.ajman:Ajman`,
  riyadh: $localize`:@@audit.clientOrgChart.riyadhProvince:Riyadh Province`,
  makkah: $localize`:@@audit.clientOrgChart.makkahProvince:Makkah Province`,
  eastern: $localize`:@@audit.clientOrgChart.easternProvince:Eastern Province`,
  tabuk: $localize`:@@audit.clientOrgChart.tabukProvince:Tabuk Province`,
  madinah: $localize`:@@audit.clientOrgChart.madinahProvince:Al Madinah Province`,
  capital: $localize`:@@audit.clientOrgChart.capital:Capital`,
  central: $localize`:@@audit.clientOrgChart.central:Central`,
  hawalli: $localize`:@@audit.clientOrgChart.hawalli:Hawalli`,
};

export const ORG_COMPANY_OWNERSHIP_LABELS: Record<string, string> = {
  private: $localize`:@@audit.clientOrgChart.private:Private`,
  public: $localize`:@@audit.clientOrgChart.public:Public`,
  government: $localize`:@@audit.clientOrgChart.government:Government`,
  family: $localize`:@@audit.clientOrgChart.familyOwned:Family-Owned`,
  'joint-venture': $localize`:@@audit.clientOrgChart.jointVenture:Joint Venture`,
  foreign: $localize`:@@audit.clientOrgChart.foreignOwned:Foreign-Owned`,
};

export const ORG_TOGGLE_ACTIONS = { Activate: 'Activate', Deactivate: 'Deactivate' } as const;
export type OrgToggleAction = typeof ORG_TOGGLE_ACTIONS[keyof typeof ORG_TOGGLE_ACTIONS];
export const ORG_DIVISION_SCOPES_LABEL = $localize`:@@audit.clientOrgChart.divisionScopes:Division Scopes`;
export const ORG_COMPANY_NODE_SUBTITLE = $localize`:@@common.organization:Organization`;
export const orgEmployeesSubtitle = (count: number | null | undefined ): string => {
  const value = count ?? 0;
  return value === 1
    ? $localize`:@@audit.clientOrgChart.oneEmployee:${value}:count: employee`
    : $localize`:@@audit.clientOrgChart.employeeCount:${value}:count: employees`;
};
export const ORG_TOGGLE_ACTION_LABELS: Record<OrgToggleAction, string> = {
  [ORG_TOGGLE_ACTIONS.Activate]: $localize`:@@common.activate:Activate`,
  [ORG_TOGGLE_ACTIONS.Deactivate]: $localize`:@@common.deactivate:Deactivate`,
};
