/* ── Dropdown options, display labels & icons for working-paper values
 * The label maps used across the list / profile / drawer screens are derived
 * from the dropdown options below, so a code always resolves to the same text
 * everywhere.
 */

import {
  AUDIT_ASSERTIONS,
  RiskLevels,
  WorkingPaperFilterKeys,
  WorkingPaperSortDirections,
  WorkingPaperStatuses,
  WorkingPaperTypes,
  type RiskLevel,
  type WorkingPaperFilterKey,
  type WorkingPaperSortDirection,
  type WorkingPaperStatus,
  type WorkingPaperType,
} from './working-papers.constants';

export interface WorkingPaperOption<T = string> {
  label: string;
  value: T;
}

const toLabelMap = <T extends string>(options: WorkingPaperOption<T>[]): Record<T, string> =>
  Object.fromEntries(options.map(o => [o.value, o.label])) as Record<T, string>;

/* ── Dropdown options ─────────────────────────────────────────────────── */

export const WORKING_PAPER_TYPE_OPTIONS: WorkingPaperOption<WorkingPaperType>[] = [
  { label: $localize`:@@audit.workingPapers.leadSchedule:Lead Schedule`, value: WorkingPaperTypes.LeadSchedule },
  { label: $localize`:@@audit.workingPapers.testOfControls:Test of Controls`, value: WorkingPaperTypes.TestOfControls },
  { label: $localize`:@@audit.workingPapers.substantiveTest:Substantive Test`, value: WorkingPaperTypes.SubstantiveTest },
  { label: $localize`:@@audit.workingPapers.analyticalReview:Analytical Review`, value: WorkingPaperTypes.AnalyticalReview },
  { label: $localize`:@@audit.workingPapers.reconciliation:Reconciliation`, value: WorkingPaperTypes.Reconciliation },
  { label: $localize`:@@audit.workingPapers.memorandum:Memorandum`, value: WorkingPaperTypes.Memo },
  { label: $localize`:@@audit.workingPapers.confirmation:Confirmation`, value: WorkingPaperTypes.Confirmation },
  { label: $localize`:@@common.other:Other`, value: WorkingPaperTypes.Other },
];

export const WORKING_PAPER_STATUS_OPTIONS: WorkingPaperOption<WorkingPaperStatus>[] = [
  { label: $localize`:@@audit.workingPapers.draft:Draft`, value: WorkingPaperStatuses.Draft },
  { label: $localize`:@@audit.workingPapers.inProgress:In Progress`, value: WorkingPaperStatuses.InProgress },
  { label: $localize`:@@audit.workingPapers.prepared:Prepared`, value: WorkingPaperStatuses.Prepared },
  { label: $localize`:@@audit.workingPapers.underReview:Under Review`, value: WorkingPaperStatuses.UnderReview },
  { label: $localize`:@@audit.workingPapers.reviewed:Reviewed`, value: WorkingPaperStatuses.Reviewed },
  { label: $localize`:@@audit.workingPapers.approved:Approved`, value: WorkingPaperStatuses.Approved },
  { label: $localize`:@@audit.workingPapers.reopened:Reopened`, value: WorkingPaperStatuses.Reopened },
];

export const RISK_LEVEL_OPTIONS: WorkingPaperOption<RiskLevel>[] = [
  { label: $localize`:@@common.high:High`, value: RiskLevels.High },
  { label: $localize`:@@common.medium:Medium`, value: RiskLevels.Medium },
  { label: $localize`:@@common.low:Low`, value: RiskLevels.Low },
];

export const AUDIT_ASSERTION_OPTIONS: WorkingPaperOption[] = [
  { label: $localize`:@@audit.workingPapers.assertionExistence:Existence`, value: 'Existence', },
  { label: $localize`:@@audit.workingPapers.assertionOccurrence:Occurrence`, value: 'Occurrence', },
  { label: $localize`:@@audit.workingPapers.assertionCompleteness:Completeness`, value: 'Completeness', },
  { label: $localize`:@@audit.workingPapers.assertionAccuracy:Accuracy`, value: 'Accuracy', },
  { label: $localize`:@@audit.workingPapers.assertionValuation:Valuation`, value: 'Valuation', },
  { label: $localize`:@@audit.workingPapers.assertionRightsObligations:Rights & Obligations`, value: 'Rights & Obligations', },
  { label: $localize`:@@audit.workingPapers.assertionCutOff:Cut-off`, value: 'Cut-off', },
  { label: $localize`:@@audit.workingPapers.assertionClassification:Classification`, value: 'Classification', },
  { label: $localize`:@@audit.workingPapers.assertionPresentationDisclosure:Presentation & Disclosure`, value: 'Presentation & Disclosure', },
];
export const AUDIT_ASSERTION_LABELS = toLabelMap(AUDIT_ASSERTION_OPTIONS);

/** Linked-finding picker on the Add / Edit drawer (finding id → title) — mock until wired to the API. */
export const WORKING_PAPER_FINDING_TITLES: Record<string, string> = {
  'F-005': 'Revenue recognised before delivery',
  'F-008': 'Unrecorded supplier invoices',
  'F-009': 'Excessive privileged access rights',
  'F-012': 'Unreconciled bank entries',
  'F-017': 'Count sheets not sequentially controlled',
  'F-021': 'Manual overrides not approved',
  'F-028': 'Low confirmation response rate',
  'F-034': 'Depreciation rates inconsistent',
  'F-045': 'Deferred tax liability understated',
  'F-051': 'Undisclosed related party transaction',
  'F-062': 'Provision not updated for 6+ months',
  'F-071': 'Cash flow forecast overly optimistic',
};

export const WORKING_PAPER_FINDING_OPTIONS: WorkingPaperOption[] =
  Object.entries(WORKING_PAPER_FINDING_TITLES).map(([id, title]) => ({ label: `${id} — ${title}`, value: id }));

/* ── Label maps (code → display text) ─────────────────────────────────── */

export const WORKING_PAPER_TYPE_LABELS = toLabelMap(WORKING_PAPER_TYPE_OPTIONS);

export const WORKING_PAPER_STATUS_LABELS = toLabelMap(WORKING_PAPER_STATUS_OPTIONS);

export const RISK_LEVEL_LABELS = toLabelMap(RISK_LEVEL_OPTIONS);

/** Status / reviewer-status wording on the auditor dashboard's "Working Papers" table. */
export const AUDITOR_WORKING_PAPER_STATUS_LABELS: Record<WorkingPaperStatus, { status: string; reviewerStatus: string; }> = {
  [WorkingPaperStatuses.Draft]: { status: $localize`:@@audit.workingPapers.draft:Draft`, reviewerStatus: '-', },
  [WorkingPaperStatuses.InProgress]: { status: $localize`:@@audit.workingPapers.inProgress:In Progress`, reviewerStatus: '-', },
  [WorkingPaperStatuses.Prepared]: { status: $localize`:@@audit.workingPapers.submitted:Submitted`, reviewerStatus: $localize`:@@common.pending:Pending`, },
  [WorkingPaperStatuses.UnderReview]: { status: $localize`:@@audit.workingPapers.submitted:Submitted`, reviewerStatus: $localize`:@@audit.workingPapers.underReview:Under Review`, },
  [WorkingPaperStatuses.Reviewed]: { status: $localize`:@@audit.workingPapers.submitted:Submitted`, reviewerStatus: $localize`:@@audit.workingPapers.approved:Approved`, },
  [WorkingPaperStatuses.Approved]: { status: $localize`:@@audit.workingPapers.approved:Approved`, reviewerStatus: $localize`:@@audit.workingPapers.approved:Approved`, },
  [WorkingPaperStatuses.Reopened]: { status: $localize`:@@audit.workingPapers.returned:Returned`, reviewerStatus: $localize`:@@audit.workingPapers.returned:Returned`, },
};

/** Prefix of each active-filter chip on the Working Papers page ('Date range' is the whole label). */
export const WORKING_PAPER_FILTER_CHIP_LABELS: Record<WorkingPaperFilterKey, string> = {
  [WorkingPaperFilterKeys.Types]: $localize`:@@audit.workingPapers.type:Type`,
  [WorkingPaperFilterKeys.Statuses]: $localize`:@@common.status:Status`,
  [WorkingPaperFilterKeys.Risks]: $localize`:@@audit.workingPapers.risk:Risk`,
  [WorkingPaperFilterKeys.Scopes]: $localize`:@@audit.workingPapers.area:Area`,
  [WorkingPaperFilterKeys.Tasks]: $localize`:@@audit.workingPapers.task:Task`,
  [WorkingPaperFilterKeys.Companies]: $localize`:@@common.company:Company`,
  [WorkingPaperFilterKeys.Divisions]: $localize`:@@common.division:Division`,
  [WorkingPaperFilterKeys.SubDivisions]: $localize`:@@common.subDivision:Sub-Division`,
  [WorkingPaperFilterKeys.Preparers]: $localize`:@@common.preparer:Preparer`,
  [WorkingPaperFilterKeys.Date]: $localize`:@@audit.workingPapers.dateRange:Date range`,
};

/* ── Icons ────────────────────────────────────────────────────────────── */

/** Sort-arrow icon classes of the list view's column headers ('' when unsorted). */
export const WORKING_PAPER_SORT_ICONS = {
  Unsorted: '',
  [WorkingPaperSortDirections.Asc]: 'pi-arrow-up',
  [WorkingPaperSortDirections.Desc]: 'pi-arrow-down',
} as const satisfies Record<'Unsorted' | WorkingPaperSortDirection, string>;

/** Activate / deactivate button icon on the list and grid. */
export const WORKING_PAPER_ACTIVE_ICONS = {
  Deactivate: 'pi pi-ban',
  Activate: 'pi pi-check-circle',
} as const;

/** File extension → PrimeIcons class of the file pills / file lists. */
export const WORKING_PAPER_FILE_ICONS: Record<string, string> = {
  pdf: 'pi-file-pdf',
  doc: 'pi-file-word',
  docx: 'pi-file-word',
  xls: 'pi-file-excel',
  xlsx: 'pi-file-excel',
  csv: 'pi-file-excel',
  png: 'pi-image',
  jpg: 'pi-image',
  jpeg: 'pi-image',
  gif: 'pi-image',
  zip: 'pi-folder',
  rar: 'pi-folder',
};

export const WORKING_PAPER_FILE_ICON_DEFAULT = 'pi-file';

/** Header icon of the Add / Edit / Review Working Paper drawer. */
export const WORKING_PAPER_DRAWER_ICONS = {
  Approve: 'pi-verified',
  Default: 'pi-file-edit',
} as const;

export const WORKING_PAPER_FIELD_LABELS = {
  title: $localize`:@@common.title:Title`,
  wpType: $localize`:@@audit.workingPapers.type:Type`,
  subDivision: $localize`:@@common.subDivision:Sub-Division`,
  scope: $localize`:@@common.scope:Scope`,
  subscope: $localize`:@@common.subScope:Sub-Scope`,
  assertion: $localize`:@@audit.workingPapers.assertion:Assertion`,
  riskLevel: $localize`:@@audit.workingPapers.riskLevel:Risk Level`,
  status: $localize`:@@common.status:Status`,
  objective: $localize`:@@audit.workingPapers.objective:Objective`,
  procedures: $localize`:@@audit.workingPapers.procedures:Procedures`,
  conclusion: $localize`:@@audit.workingPapers.conclusion:Conclusion`,
  notes: $localize`:@@audit.workingPapers.notes:Notes`,
} as const;
