/* ── Dropdown options, display labels, colours & icons for finding values
 * The label maps used across the list / profile / detail / dashboard screens
 * are derived from the dropdown options below, so a code always resolves to
 * the same text everywhere.
 */

import {
  FindingFilterKeys,
  FindingSeverities,
  FindingSortDirections,
  FindingStatuses,
  type FindingFilterKey,
  type FindingSeverity,
  type FindingSortDirection,
  type FindingStatus,
} from './findings.constants';

export interface FindingOption<T = string> {
  label: string;
  value: T;
}

const toLabelMap = <T extends string>(options: FindingOption<T>[]): Record<T, string> =>
  Object.fromEntries(options.map(o => [o.value, o.label])) as Record<T, string>;

/* ── Dropdown options ─────────────────────────────────────────────────── */

export const FINDING_SEVERITY_OPTIONS: FindingOption<FindingSeverity>[] = [
  { label: $localize`:@@common.critical:Critical`, value: FindingSeverities.Critical },
  { label: $localize`:@@common.high:High`,         value: FindingSeverities.High },
  { label: $localize`:@@common.medium:Medium`,     value: FindingSeverities.Medium },
  { label: $localize`:@@common.low:Low`,           value: FindingSeverities.Low },
];

export const FINDING_STATUS_OPTIONS: FindingOption<FindingStatus>[] = [
  { label: $localize`:@@common.open:Open`, value: FindingStatuses.Open },
  { label: $localize`:@@audit.findings.inProgress:In Progress`, value: FindingStatuses.InProgress },
  { label: $localize`:@@audit.findings.responded:Responded`, value: FindingStatuses.Responded },
  { label: $localize`:@@audit.findings.verified:Verified`, value: FindingStatuses.Verified },
  { label: $localize`:@@common.closed:Closed`, value: FindingStatuses.Closed },
  { label: $localize`:@@common.overdue:Overdue`, value: FindingStatuses.Overdue },
  { label: $localize`:@@audit.findings.escalated:Escalated`, value: FindingStatuses.Escalated },
  { label: $localize`:@@common.rejected:Rejected`, value: FindingStatuses.Rejected },
];

/** Risk categories on the Add / Edit Finding drawer (code → stored display label). */
export const FINDING_RISK_OPTIONS: FindingOption[] = [
  { label: 'Risk related to accounts', value: 'finance' },
  { label: 'Risk in Human Resources',  value: 'hr'      },
  { label: 'IT TAX risks',             value: 'it'      },
];

/** Linked-observation picker on the Add / Edit Finding drawer — mock until wired to the API. */
export const FINDING_OBSERVATION_OPTIONS: FindingOption[] = [
  { label: 'EV-001 — Bank Reconciliation Q1',   value: 'EV-001' },
  { label: 'EV-002 — IT Access Control Review', value: 'EV-002' },
  { label: 'EV-003 — HR Policy Document',       value: 'EV-003' },
  { label: 'EV-004 — Vendor Contract Audit',    value: 'EV-004' },
  { label: 'EV-005 — Patch Management Logs',    value: 'EV-005' },
];

/* ── Label maps (code → display text) ─────────────────────────────────── */

export const FINDING_SEVERITY_LABELS = toLabelMap(FINDING_SEVERITY_OPTIONS);

export const FINDING_STATUS_LABELS = toLabelMap(FINDING_STATUS_OPTIONS);

/** Risk code → label, and the reverse (label stored on the finding → form code). */
export const FINDING_RISK_LABELS: Record<string, string> = toLabelMap(FINDING_RISK_OPTIONS);
export const FINDING_RISK_VALUES: Record<string, string> =
  Object.fromEntries(FINDING_RISK_OPTIONS.map(o => [o.label, o.value]));

/** Status wording on the auditor-execution tab's "My Findings" cards/table. */
export const AUDITOR_FINDING_STATUS_LABELS: Record<FindingStatus, string> = {
  [FindingStatuses.Open]: 'Draft',
  [FindingStatuses.Rejected]: 'Draft',
  [FindingStatuses.InProgress]: 'Submitted',
  [FindingStatuses.Responded]: 'Under Review',
  [FindingStatuses.Escalated]: 'Under Review',
  [FindingStatuses.Overdue]: 'Under Review',
  [FindingStatuses.Verified]: 'Approved',
  [FindingStatuses.Closed]: 'Closed',
};

/** Severity → High / Medium / Low risk wording on the auditor dashboard. */
export const FINDING_SEVERITY_RISK_LABELS: Record<FindingSeverity, 'High' | 'Medium' | 'Low'> = {
  [FindingSeverities.Critical]: 'High',
  [FindingSeverities.High]: 'High',
  [FindingSeverities.Medium]: 'Medium',
  [FindingSeverities.Low]: 'Low',
};

/** Severities (and their labels) on the dashboard's "Open Findings by Severity" pie. */
export const OPEN_SEVERITY_PIE_SEVERITIES: FindingSeverity[] = [
  FindingSeverities.Critical,
  FindingSeverities.High,
  FindingSeverities.Medium,
];

/** Prefix of each active-filter chip on the Findings page ('Repeated' / 'Date range' are the whole label). */
export const FINDING_FILTER_CHIP_LABELS: Record<FindingFilterKey, string> = {
  [FindingFilterKeys.Severities]: $localize`:@@common.severity:Severity`,
  [FindingFilterKeys.Statuses]: $localize`:@@common.status:Status`,
  [FindingFilterKeys.Subdivisions]: $localize`:@@common.subDivision:Sub-Division`,
  [FindingFilterKeys.Companies]: $localize`:@@common.company:Company`,
  [FindingFilterKeys.Divisions]: $localize`:@@common.division:Division`,
  [FindingFilterKeys.Scopes]: $localize`:@@common.scope:Scope`,
  [FindingFilterKeys.Subscopes]: $localize`:@@common.subScope:Sub-Scope`,
  [FindingFilterKeys.Auditors]: $localize`:@@audit.findings.auditor:Auditor`,
  [FindingFilterKeys.Repeated]: $localize`:@@audit.findings.repeated:Repeated`,
  [FindingFilterKeys.Date]: $localize`:@@audit.findings.dateRange:Date range`,
};

/* ── Colours & icons ──────────────────────────────────────────────────── */

export const FINDING_SEVERITY_COLORS: Record<FindingSeverity, string> = {
  [FindingSeverities.Critical]: '#ef4444',
  [FindingSeverities.High]: '#f97316',
  [FindingSeverities.Medium]: '#f59e0b',
  [FindingSeverities.Low]: '#94a3b8',
};

/** Sort-arrow icon classes of the list view's column headers ('' when unsorted). */
export const FINDING_SORT_ICONS = {
  Unsorted: '',
  [FindingSortDirections.Asc]: 'pi-arrow-up',
  [FindingSortDirections.Desc]: 'pi-arrow-down',
} as const satisfies Record<'Unsorted' | FindingSortDirection, string>;

/** Activate / deactivate button icons (list rows use the bare class, grid cards the full one). */
export const FINDING_ACTIVE_ICONS = {
  Deactivate: 'pi-ban',
  Activate: 'pi-check-circle',
  DeactivateFull: 'pi pi-ban',
  ActivateFull: 'pi pi-check-circle',
} as const;

export const FINDING_LOADING_ICON = 'pi-spin pi-spinner';
export const FINDING_VIEW_ICON = 'pi-eye';

/** Profile drawer document icons, by file extension. */
export const FINDING_DOCUMENT_ICONS: Record<string, string> = {
  pdf: 'pi pi-file-pdf',
  xls: 'pi pi-file-excel',
  xlsx: 'pi pi-file-excel',
  doc: 'pi pi-file-word',
  docx: 'pi pi-file-word',
};
export const FINDING_DOCUMENT_ICON_DEFAULT = 'pi pi-file';

/** Detail page evidence icons, by file type. */
export const FINDING_EVIDENCE_ICONS: Record<string, string> = {
  pdf: 'pi-file-pdf',
  xls: 'pi-file-excel',
  xlsx: 'pi-file-excel',
  csv: 'pi-file-excel',
  doc: 'pi-file-word',
  docx: 'pi-file-word',
  png: 'pi-image',
  jpg: 'pi-image',
  jpeg: 'pi-image',
  gif: 'pi-image',
  svg: 'pi-image',
  zip: 'pi-folder',
  rar: 'pi-folder',
  '7z': 'pi-folder',
};
export const FINDING_EVIDENCE_ICON_DEFAULT = 'pi-file';
export const FINDING_REPEATED_LABEL = $localize`:@@audit.findings.repeated:Repeated`;

export const TEAM_FINDING_AGING_LABELS = {
  Fresh: $localize`:@@audit.findings.aging0To7Days:0–7 days`,
  Recent: $localize`:@@audit.findings.aging8To30Days:8–30 days`,
  Aging: $localize`:@@audit.findings.aging31To60Days:31–60 days`,
  Stale: $localize`:@@audit.findings.aging60PlusDays:60+ days`,
} as const;

export const FINDING_FIELD_LABELS = {
  Title: $localize`:@@common.title:Title`,
  Company: $localize`:@@common.company:Company`,
  Division: $localize`:@@common.division:Division`,
  SubDivision: $localize`:@@common.subDivision:Sub-Division`,
  Scope: $localize`:@@common.scope:Scope`,
  SubScope: $localize`:@@common.subScope:Sub-Scope`,
  Task: $localize`:@@audit.findings.task:Task`,
  Severity: $localize`:@@common.severity:Severity`,
  Risk: $localize`:@@audit.findings.risk:Risk`,
  Owner: $localize`:@@audit.findings.owner:Owner`,
  RaisedFrom: $localize`:@@audit.findings.findingRaisedFrom:Finding raised from`,
  LinkedEvidence: $localize`:@@audit.findings.linkedEvidence:Linked Evidence`,
  LinkedObservation: $localize`:@@audit.findings.linkedObservation:Linked Observation`,
  Description: $localize`:@@common.description:Description`,
} as const;