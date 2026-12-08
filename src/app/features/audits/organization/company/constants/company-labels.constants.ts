/* ── Dropdown options, display labels & tag severities for company values ─
 * The label maps used by the listing/profile are derived from the dropdown
 * options below, so a code always resolves to the same text the user picked
 * in the Add/Edit Company form.
 */

import type { CompanySortOption } from './company.constants';

export type CompanyTagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

export interface CompanyOption {
  label: string;
  value: string;
}

const toLabelMap = (options: CompanyOption[]): Record<string, string> =>
  Object.fromEntries(options.map(o => [o.value, o.label]));

/* ── Dropdown options (Add/Edit Company form) ─────────────────────────── */

export const COMPANY_COUNTRY_OPTIONS: CompanyOption[] = [
  { label: $localize`:@@audit.companyOrganization.country.afghanistan:Afghanistan`, value: 'AF' },
  { label: $localize`:@@audit.companyOrganization.country.albania:Albania`, value: 'AL' },
  { label: $localize`:@@audit.companyOrganization.country.algeria:Algeria`, value: 'DZ' },
  { label: $localize`:@@audit.companyOrganization.country.andorra:Andorra`, value: 'AD' },
  { label: $localize`:@@audit.companyOrganization.country.angola:Angola`, value: 'AO' },
  { label: $localize`:@@audit.companyOrganization.country.argentina:Argentina`, value: 'AR' },
  { label: $localize`:@@audit.companyOrganization.country.armenia:Armenia`, value: 'AM' },
  { label: $localize`:@@audit.companyOrganization.country.australia:Australia`, value: 'AU' },
  { label: $localize`:@@audit.companyOrganization.country.austria:Austria`, value: 'AT' },
  { label: $localize`:@@audit.companyOrganization.country.azerbaijan:Azerbaijan`, value: 'AZ' },
  { label: $localize`:@@audit.companyOrganization.country.bahrain:Bahrain`, value: 'BH' },
  { label: $localize`:@@audit.companyOrganization.country.bangladesh:Bangladesh`, value: 'BD' },
  { label: $localize`:@@audit.companyOrganization.country.belarus:Belarus`, value: 'BY' },
  { label: $localize`:@@audit.companyOrganization.country.belgium:Belgium`, value: 'BE' },
  { label: $localize`:@@audit.companyOrganization.country.bhutan:Bhutan`, value: 'BT' },
  { label: $localize`:@@audit.companyOrganization.country.bolivia:Bolivia`, value: 'BO' },
  { label: $localize`:@@audit.companyOrganization.country.bosniaAndHerzegovina:Bosnia and Herzegovina`, value: 'BA' },
  { label: $localize`:@@audit.companyOrganization.country.botswana:Botswana`, value: 'BW' },
  { label: $localize`:@@audit.companyOrganization.country.brazil:Brazil`, value: 'BR' },
  { label: $localize`:@@audit.companyOrganization.country.brunei:Brunei`, value: 'BN' },
  { label: $localize`:@@audit.companyOrganization.country.bulgaria:Bulgaria`, value: 'BG' },
  { label: $localize`:@@audit.companyOrganization.country.cambodia:Cambodia`, value: 'KH' },
  { label: $localize`:@@audit.companyOrganization.country.cameroon:Cameroon`, value: 'CM' },
  { label: $localize`:@@audit.companyOrganization.country.canada:Canada`, value: 'CA' },
  { label: $localize`:@@audit.companyOrganization.country.chile:Chile`, value: 'CL' },
  { label: $localize`:@@audit.companyOrganization.country.china:China`, value: 'CN' },
  { label: $localize`:@@audit.companyOrganization.country.colombia:Colombia`, value: 'CO' },
  { label: $localize`:@@audit.companyOrganization.country.costaRica:Costa Rica`, value: 'CR' },
  { label: $localize`:@@audit.companyOrganization.country.croatia:Croatia`, value: 'HR' },
  { label: $localize`:@@audit.companyOrganization.country.cyprus:Cyprus`, value: 'CY' },
  { label: $localize`:@@audit.companyOrganization.country.czechRepublic:Czech Republic`, value: 'CZ' },
  { label: $localize`:@@audit.companyOrganization.country.denmark:Denmark`, value: 'DK' },
  { label: $localize`:@@audit.companyOrganization.country.egypt:Egypt`, value: 'EG' },
  { label: $localize`:@@audit.companyOrganization.country.estonia:Estonia`, value: 'EE' },
  { label: $localize`:@@audit.companyOrganization.country.finland:Finland`, value: 'FI' },
  { label: $localize`:@@audit.companyOrganization.country.france:France`, value: 'FR' },
  { label: $localize`:@@audit.companyOrganization.country.georgia:Georgia`, value: 'GE' },
  { label: $localize`:@@audit.companyOrganization.country.germany:Germany`, value: 'DE' },
  { label: $localize`:@@audit.companyOrganization.country.ghana:Ghana`, value: 'GH' },
  { label: $localize`:@@audit.companyOrganization.country.greece:Greece`, value: 'GR' },
  { label: $localize`:@@audit.companyOrganization.country.hongKong:Hong Kong`, value: 'HK' },
  { label: $localize`:@@audit.companyOrganization.country.hungary:Hungary`, value: 'HU' },
  { label: $localize`:@@audit.companyOrganization.country.iceland:Iceland`, value: 'IS' },
  { label: $localize`:@@audit.companyOrganization.country.india:India`, value: 'IN' },
  { label: $localize`:@@audit.companyOrganization.country.indonesia:Indonesia`, value: 'ID' },
  { label: $localize`:@@audit.companyOrganization.country.iran:Iran`, value: 'IR' },
  { label: $localize`:@@audit.companyOrganization.country.iraq:Iraq`, value: 'IQ' },
  { label: $localize`:@@audit.companyOrganization.country.ireland:Ireland`, value: 'IE' },
  { label: $localize`:@@audit.companyOrganization.country.israel:Israel`, value: 'IL' },
  { label: $localize`:@@audit.companyOrganization.country.italy:Italy`, value: 'IT' },
  { label: $localize`:@@audit.companyOrganization.country.japan:Japan`, value: 'JP' },
  { label: $localize`:@@audit.companyOrganization.country.jordan:Jordan`, value: 'JO' },
  { label: $localize`:@@audit.companyOrganization.country.kazakhstan:Kazakhstan`, value: 'KZ' },
  { label: $localize`:@@audit.companyOrganization.country.kenya:Kenya`, value: 'KE' },
  { label: $localize`:@@audit.companyOrganization.country.kuwait:Kuwait`, value: 'KW' },
  { label: $localize`:@@audit.companyOrganization.country.lebanon:Lebanon`, value: 'LB' },
  { label: $localize`:@@audit.companyOrganization.country.luxembourg:Luxembourg`, value: 'LU' },
  { label: $localize`:@@audit.companyOrganization.country.malaysia:Malaysia`, value: 'MY' },
  { label: $localize`:@@audit.companyOrganization.country.maldives:Maldives`, value: 'MV' },
  { label: $localize`:@@audit.companyOrganization.country.mexico:Mexico`, value: 'MX' },
  { label: $localize`:@@audit.companyOrganization.country.morocco:Morocco`, value: 'MA' },
  { label: $localize`:@@audit.companyOrganization.country.nepal:Nepal`, value: 'NP' },
  { label: $localize`:@@audit.companyOrganization.country.netherlands:Netherlands`, value: 'NL' },
  { label: $localize`:@@audit.companyOrganization.country.newZealand:New Zealand`, value: 'NZ' },
  { label: $localize`:@@audit.companyOrganization.country.nigeria:Nigeria`, value: 'NG' },
  { label: $localize`:@@audit.companyOrganization.country.norway:Norway`, value: 'NO' },
  { label: $localize`:@@audit.companyOrganization.country.oman:Oman`, value: 'OM' },
  { label: $localize`:@@audit.companyOrganization.country.pakistan:Pakistan`, value: 'PK' },
  { label: $localize`:@@audit.companyOrganization.country.philippines:Philippines`, value: 'PH' },
  { label: $localize`:@@audit.companyOrganization.country.poland:Poland`, value: 'PL' },
  { label: $localize`:@@audit.companyOrganization.country.portugal:Portugal`, value: 'PT' },
  { label: $localize`:@@audit.companyOrganization.country.qatar:Qatar`, value: 'QA' },
  { label: $localize`:@@audit.companyOrganization.country.romania:Romania`, value: 'RO' },
  { label: $localize`:@@audit.companyOrganization.country.russia:Russia`, value: 'RU' },
  { label: $localize`:@@audit.companyOrganization.country.saudiArabia:Saudi Arabia`, value: 'SA' },
  { label: $localize`:@@audit.companyOrganization.country.singapore:Singapore`, value: 'SG' },
  { label: $localize`:@@audit.companyOrganization.country.southAfrica:South Africa`, value: 'ZA' },
  { label: $localize`:@@audit.companyOrganization.country.southKorea:South Korea`, value: 'KR' },
  { label: $localize`:@@audit.companyOrganization.country.spain:Spain`, value: 'ES' },
  { label: $localize`:@@audit.companyOrganization.country.sriLanka:Sri Lanka`, value: 'LK' },
  { label: $localize`:@@audit.companyOrganization.country.sweden:Sweden`, value: 'SE' },
  { label: $localize`:@@audit.companyOrganization.country.switzerland:Switzerland`, value: 'CH' },
  { label: $localize`:@@audit.companyOrganization.country.thailand:Thailand`, value: 'TH' },
  { label: $localize`:@@audit.companyOrganization.country.turkey:Turkey`, value: 'TR' },
  { label: $localize`:@@audit.companyOrganization.country.ukraine:Ukraine`, value: 'UA' },
  { label: $localize`:@@audit.companyOrganization.country.unitedArabEmirates:United Arab Emirates`, value: 'AE' },
  { label: $localize`:@@audit.companyOrganization.country.unitedKingdom:United Kingdom`, value: 'GB' },
  { label: $localize`:@@audit.companyOrganization.country.unitedStates:United States`, value: 'US' },
  { label: $localize`:@@audit.companyOrganization.country.vietnam:Vietnam`, value: 'VN' },
];

export const COMPANY_REGION_OPTIONS: CompanyOption[] = [
  { label: $localize`:@@audit.companyOrganization.region.abuDhabi:Abu Dhabi`, value: 'AUH' },
  { label: $localize`:@@audit.companyOrganization.region.alAin:Al Ain`, value: 'AAN' },
  { label: $localize`:@@audit.companyOrganization.region.dubai:Dubai`, value: 'DXB' },
  { label: $localize`:@@audit.companyOrganization.region.jebelAli:Jebel Ali`, value: 'JEA' },
  { label: $localize`:@@audit.companyOrganization.region.hatta:Hatta`, value: 'HTA' },
  { label: $localize`:@@audit.companyOrganization.region.sharjah:Sharjah`, value: 'SHJ' },
  { label: $localize`:@@audit.companyOrganization.region.khorFakkan:Khor Fakkan`, value: 'KFK' },
  { label: $localize`:@@audit.companyOrganization.region.kalba:Kalba`, value: 'KLB' },
  { label: $localize`:@@audit.companyOrganization.region.dibbaAlHisn:Dibba Al Hisn`, value: 'DBH' },
  { label: $localize`:@@audit.companyOrganization.region.ajman:Ajman`, value: 'AJM' },
  { label: $localize`:@@audit.companyOrganization.region.masfout:Masfout`, value: 'MSF' },
  { label: $localize`:@@audit.companyOrganization.region.manama:Manama`, value: 'MNM' },
  { label: $localize`:@@audit.companyOrganization.region.rasAlKhaimah:Ras Al Khaimah`, value: 'RAK' },
  { label: $localize`:@@audit.companyOrganization.region.alHamra:Al Hamra`, value: 'HAM' },
  { label: $localize`:@@audit.companyOrganization.region.fujairah:Fujairah`, value: 'FUJ' },
  { label: $localize`:@@audit.companyOrganization.region.dibbaAlFujairah:Dibba Al Fujairah`, value: 'DBF' },
  { label: $localize`:@@audit.companyOrganization.region.ummAlQuwain:Umm Al Quwain`, value: 'UAQ' },
  { label: $localize`:@@audit.companyOrganization.region.falajAlMualla:Falaj Al Mualla`, value: 'FLJ' },
];

/** Regulators listed under "Regulatory Industry". */
export const COMPANY_REG_INDUSTRY_OPTIONS: CompanyOption[] = [
  { label: 'CBUAE', value: 'CBUAE' },
  { label: 'DFSA', value: 'DFSA' },
  { label: 'ADGM', value: 'ADGM' },
  { label: 'ESCA', value: 'ESCA' },
  { label: 'MOE', value: 'MOE' },
  { label: $localize`:@@common.other:Other`, value: 'Other' },
];

export const COMPANY_ENTITY_TYPE_OPTIONS: CompanyOption[] = [
  { label: 'LLC', value: 'LLC' },
  { label: $localize`:@@audit.companyOrganization.entityType.branch:Branch`, value: 'Branch' },
  { label: $localize`:@@audit.companyOrganization.entityType.publicCompany:Public Co.`, value: 'Public Co.' },
  { label: $localize`:@@audit.companyOrganization.entityType.partnership:Partnership`, value: 'Partnership' },
];

export const COMPANY_OWNERSHIP_TYPE_OPTIONS: CompanyOption[] = [
  { label: $localize`:@@audit.companyOrganization.ownership.private:Private`, value: 'private' },
  { label: $localize`:@@audit.companyOrganization.ownership.public:Public`, value: 'public' },
  { label: $localize`:@@audit.companyOrganization.ownership.government:Government`, value: 'government' },
  { label: $localize`:@@audit.companyOrganization.ownership.familyOwned:Family-Owned`, value: 'family' },
  { label: $localize`:@@audit.companyOrganization.ownership.jointVenture:Joint Venture`, value: 'joint-venture' },
  { label: $localize`:@@audit.companyOrganization.ownership.foreignOwned:Foreign-Owned`, value: 'foreign' },
];

export const COMPANY_CURRENCY_OPTIONS: CompanyOption[] = [
  { label: $localize`:@@audit.companyOrganization.currency.aed:AED – UAE Dirham`, value: 'AED' },
  { label: $localize`:@@audit.companyOrganization.currency.usd:USD – US Dollar`, value: 'USD' },
  { label: $localize`:@@audit.companyOrganization.currency.eur:EUR – Euro`, value: 'EUR' },
  { label: $localize`:@@audit.companyOrganization.currency.gbp:GBP – British Pound`, value: 'GBP' },
  { label: $localize`:@@audit.companyOrganization.currency.sar:SAR – Saudi Riyal`, value: 'SAR' },
  { label: $localize`:@@audit.companyOrganization.currency.qar:QAR – Qatari Riyal`, value: 'QAR' },
  { label: $localize`:@@audit.companyOrganization.currency.inr:INR – Indian Rupee`, value: 'INR' },
];

export const COMPANY_TURNOVER_BRACKET_OPTIONS: CompanyOption[] = [
  { label: $localize`:@@audit.companyOrganization.turnover.preSetRanges:pre-set ranges`, value: 'pre-set ranges' },
  { label: $localize`:@@audit.companyOrganization.turnover.configurable:configurable`, value: 'configurable' },
];

export const COMPANY_RISK_RATING_OPTIONS: CompanyOption[] = [
  { label: $localize`:@@common.low:Low`, value: 'low' },
  { label: $localize`:@@common.medium:Medium`, value: 'medium' },
  { label: $localize`:@@common.high:High`, value: 'high' },
  { label: $localize`:@@common.critical:Critical`, value: 'critical' },
];

export const COMPANY_RISK_OWNER_OPTIONS: CompanyOption[] = [
  { label: $localize`:@@audit.companyOrganization.riskOwner.auditPartner:Audit Partner`, value: 'audit-partner' },
  { label: $localize`:@@audit.companyOrganization.riskOwner.auditManager:Audit Manager`, value: 'audit-manager' },
  { label: $localize`:@@audit.companyOrganization.riskOwner.riskOfficer:Risk Officer`, value: 'risk-officer' },
  { label: $localize`:@@audit.companyOrganization.riskOwner.complianceOfficer:Compliance Officer`, value: 'compliance-officer' },
  { label: 'CFO', value: 'cfo' },
];

export const COMPANY_AUDIT_CYCLE_OPTIONS: CompanyOption[] = [
  { label: $localize`:@@audit.companyOrganization.auditCycle.quarterly:Quarterly`, value: 'quarterly' },
  { label: $localize`:@@audit.companyOrganization.auditCycle.semiAnnual:Semi-Annual`, value: 'semi-annual' },
  { label: $localize`:@@audit.companyOrganization.auditCycle.annual:Annual`, value: 'annual' },
  { label: $localize`:@@audit.companyOrganization.auditCycle.biAnnual:Bi-Annual`, value: 'bi-annual' },
  { label: $localize`:@@audit.companyOrganization.auditCycle.adHoc:Ad-hoc`, value: 'ad-hoc' },
];

/** Sort dropdown on the companies listing page. */
export const COMPANY_SORT_OPTIONS: { label: string; value: CompanySortOption }[] = [
  { label: $localize`:@@audit.companyOrganization.sort.nameAsc:Name (A–Z)`, value: 'name_asc' },
  { label: $localize`:@@audit.companyOrganization.sort.nameDesc:Name (Z–A)`, value: 'name_desc' },
  { label: $localize`:@@audit.companyOrganization.sort.recentlyAdded:Recently Added`, value: 'recent' },
];

/* ── Label maps (code → display text) ─────────────────────────────────── */
const countryLabels = toLabelMap(COMPANY_COUNTRY_OPTIONS);

export const COMPANY_COUNTRY_LABELS: Record<string, string> = {
  ...toLabelMap(COMPANY_COUNTRY_OPTIONS),
  UK: countryLabels['GB'],
};

export const COMPANY_RISK_RATING_LABELS = toLabelMap(COMPANY_RISK_RATING_OPTIONS);

export const COMPANY_REGION_LABELS = toLabelMap(COMPANY_REGION_OPTIONS);

export const COMPANY_OWNERSHIP_LABELS = toLabelMap(COMPANY_OWNERSHIP_TYPE_OPTIONS);

export const COMPANY_RISK_OWNER_LABELS = toLabelMap(COMPANY_RISK_OWNER_OPTIONS);

export const COMPANY_AUDIT_CYCLE_LABELS = toLabelMap(COMPANY_AUDIT_CYCLE_OPTIONS);

/* ── Approval status chip (orgStatus) ─────────────────────────────────── */

export const COMPANY_ORG_STATUS_LABELS: Record<string, string> = {
  pending_review: $localize`:@@common.pendingReview:Pending Review`,
  approved: $localize`:@@common.approved:Approved`,
  rejected: $localize`:@@common.rejected:Rejected`,
};

export const COMPANY_ORG_STATUS_SEVERITY: Record<string, CompanyTagSeverity> = {
  pending_review: 'warn',
  approved: 'success',
  rejected: 'danger',
};
