/* ── User-facing text for the findings module ─────────────────────────── */

import { FindingBlockAction, FindingBlockActions } from "./findings.constants";

export const FINDING_TOAST_MESSAGES = {
  Created: $localize`:@@audit.findings.addedSuccess:New finding has been successfully added.`,
  CreatedTitle: $localize`:@@audit.findings.findingCreated:Finding Created`,
  Updated: $localize`:@@audit.findings.updatedSuccess:Finding details have been successfully updated.`,
  UpdatedTitle: $localize`:@@audit.findings.findingUpdated:Finding Updated`,
} as const;

/** Add / Edit Finding drawer copy, by mode. */
export const FINDING_DRAWER_HEADERS = {
  Create: {
    Title: $localize`:@@audit.findings.addNewFinding:Add New Finding`,
    Subtitle: $localize`:@@audit.findings.addFindingSubtitle:Provision platform access for a new finding`,
    Submit: $localize`:@@audit.findings.addFindingUppercase:ADD FINDING`,
  },
  Edit: {
    Title: $localize`:@@audit.findings.editFinding:Edit Finding`,
    Subtitle: $localize`:@@audit.findings.updateFindingDetails:Update finding details`,
    Submit: $localize`:@@audit.findings.saveChanges:Save Changes`,
  },
  Approve: {
    Title: $localize`:@@audit.findings.reviewFinding:Review Finding`,
    Subtitle: $localize`:@@audit.findings.reviewFindingSubtitle:Edit finding details, add your notes and approve or reject`,
  },
} as const;

export const FINDING_FORM_PLACEHOLDERS = {
  Division: $localize`:@@audit.findings.selectDivision:Select division`,
  CompanyFirst: $localize`:@@audit.findings.selectCompanyFirst:Select a company first`,
  Subdivision: $localize`:@@audit.findings.selectSubDivision:Select sub-division`,
  DivisionFirst: $localize`:@@audit.findings.selectDivisionFirst:Select a division first`,
  NoSubdivisions: $localize`:@@audit.findings.noSubDivisionsForDivision:No sub-divisions for this division`,
  Scope: $localize`:@@audit.findings.selectScope:Select scope`,
  SubdivisionFirst: $localize`:@@audit.findings.selectSubDivisionFirst:Select a sub-division first`,
  Subscope: $localize`:@@audit.findings.selectSubScope:Select sub-scope`,
  ScopeFirst: $localize`:@@audit.findings.selectScopeFirst:Select a scope first`,
  NoSubscopes: $localize`:@@audit.findings.noSubScopesForScope:No sub-scopes for this scope`,
  Task: $localize`:@@audit.findings.selectTask:Select task`,
  AuditPlan: $localize`:@@audit.findings.selectAuditPlan:Select audit plan`,
} as const;

export const FINDING_SUB_DIVISION_FILTER_PLACEHOLDERS = {
  All: $localize`:@@audit.findings.allSubDivisions:All sub-divisions`,
  None: $localize`:@@audit.findings.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

/** Activate / deactivate tooltips & aria-labels on the list and grid. */
export const FINDING_ACTIVE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  ActivateAria: $localize`:@@audit.findings.activateFinding:Activate finding`,
  DeactivateAria: $localize`:@@audit.findings.deactivateFinding:Deactivate finding`,
} as const;

/** Shown when a value (e.g. scope, owner, severity) is missing. */
export const FINDING_EMPTY_VALUE = '—';

/** Fallback company / division name for findings without one. */
export const FINDING_UNASSIGNED_LABEL = 'Unassigned';

export const filterChipLabel = (prefix: string, count: number): string => $localize`:@@audit.findings.filterChipCount:${prefix}:prefix:: ${count}:count:`;

export const previousOccurrenceTooltip = (id: string): string => $localize`:@@audit.findings.previousFinding:Previous: ${id}:findingId:`;
export const REPEATED_FINDING_TOOLTIP = $localize`:@@audit.findings.repeatedFinding:Repeated Finding`;

/* ── Overdue side card ────────────────────────────────────────────────── */

export const NO_OVERDUE_FINDINGS = $localize`:@@audit.findings.noOverdueFindings:No overdue findings`;

export const dueOnLabel = (date: string): string => $localize`:@@audit.findings.dueSingleDate:Due ${date}:date:`;

export const dueRangeLabel = (from: string, to: string): string => $localize`:@@audit.findings.dueDateRangeValue:Due ${from}:fromDate: – ${to}:toDate:`;

export const findingToggleConfirmationMessage = (action: FindingBlockAction, findingId: string): string => 
  action === FindingBlockActions.Deactivate 
    ? $localize`:@@audit.findings.deactivateConfirmationMessage:Are you sure you want to deactivate ${findingId}:findingId:?` 
    : $localize`:@@audit.findings.activateConfirmationMessage:Are you sure you want to activate ${findingId}:findingId:?`;

export const findingToggleConfirmLabel = (action: FindingBlockAction): string => 
  action === FindingBlockActions.Deactivate ? 
  $localize`:@@audit.findings.yesDeactivate:Yes, Deactivate` 
  : $localize`:@@audit.findings.yesActivate:Yes, Activate`;

export const FINDING_TOGGLE_CONFIRMATION_LABELS = {
  Activate: $localize`:@@audit.findings.activateConfirmation:Activate confirmation`,
  Deactivate: $localize`:@@audit.findings.deactivateConfirmation:Deactivate confirmation`,
  YesActivate: $localize`:@@audit.findings.yesActivate:Yes, Activate`,
  YesDeactivate: $localize`:@@audit.findings.yesDeactivate:Yes, Deactivate`,
} as const;

export const FINDING_IMPORT_MESSAGES = {
  InvalidFile: $localize`:@@audit.findings.importInvalidFile:Please choose a CSV or Excel file.`,
  FileTooLarge: $localize`:@@audit.findings.importFileTooLarge:The file must be 10 MB or smaller.`,
  ChooseFile: $localize`:@@audit.findings.importChooseFile:Choose a file before uploading.`,
  EmptyFile: $localize`:@@audit.findings.importEmptyFile:The file contains no findings.`,
  ReadError: $localize`:@@audit.findings.importReadError:Unable to read the Excel file.`,
  SuccessTitle: $localize`:@@audit.findings.importSuccess:Import successful`,
} as const;

export const findingsCountLabel = (count: number): string => count === 1 ? $localize`:@@audit.findings.findingCount:${count}:count: finding` : $localize`:@@audit.findings.findingsCount:${count}:count: findings`;
export const daysOverdueLabel = (days: number | undefined): string => {
  if (days === undefined) return '';
  return days === 1 ? $localize`:@@audit.findings.dayOverdueShort:${days}:days:d overdue` : $localize`:@@audit.findings.daysOverdueShort:${days}:days:d overdue`;
};
export const completedCountLabel = (count: number): string => $localize`:@@audit.findings.completedCount:${count}:count: completed`;
export const repeatedFindingCountLabel = (count: number): string => count === 1 ? $localize`:@@audit.findings.repeatedFindingCount:${count}:count: repeated finding` : $localize`:@@audit.findings.repeatedFindingsCount:${count}:count: repeated findings`;

export const findingImportOwnerMissing = (row: number): string => $localize`:@@audit.findings.importOwnerMissing:Row ${row}:row:: owner is missing`;
export const findingImportOwnerNotFound = (row: number, owner: string): string => $localize`:@@audit.findings.importOwnerNotFound:Row ${row}:row:: owner "${owner}:owner:" does not match any user`;
export const findingImportMoreErrors = (count: number): string => $localize`:@@audit.findings.importMoreErrors: (+${count}:count: more)`;
export const FINDING_IMPORT_OWNER_HINT = $localize`:@@audit.findings.importOwnerErrorHint:Use the user's full name or email.`;
export const findingImportSuccess = (count: number): string => count === 1 ? $localize`:@@audit.findings.importOneSuccess:1 finding added to the list.` : $localize`:@@audit.findings.importManySuccess:${count}:count: findings added to the list.`;

export const FINDING_APPROVAL_CONFIRM_DIALOGS = {
  Approve: {
    Title: $localize`:@@audit.findings.confirmApproval:Confirm Approval`,
    Message: $localize`:@@audit.findings.confirmApprovalMessage:Are you sure you want to approve this finding? This action cannot be undone.`,
    ConfirmLabel: $localize`:@@audit.findings.yesApprove:Yes, Approve`,
  },
  Reject: {
    Title: $localize`:@@audit.findings.confirmRejection:Confirm Rejection`,
    Message: $localize`:@@audit.findings.confirmRejectionMessage:Are you sure you want to reject this finding? The submitter will be notified.`,
    ConfirmLabel: $localize`:@@audit.findings.yesReject:Yes, Reject`,
  },
} as const;

export const findingSeverityWithLabel = (severity: string): string =>
  $localize`:@@audit.findings.severityValue:${severity}:severity: Severity`;

export const findingUploadedByLabel = (name: string): string =>
  $localize`:@@audit.findings.uploadedByName:Uploaded by ${name}:name:`;

export const findingUpdatedByLabel = (name: string): string =>
  $localize`:@@audit.findings.updatedByName:Updated by ${name}:name:`;

export const findingEscalatedToLabel = (name: string): string =>
  $localize`:@@audit.findings.escalatedToName:Escalated to ${name}:name:`;

export const findingEvidenceTabLabel = (count: number): string =>
  $localize`:@@audit.findings.evidenceTab:Evidence (${count}:count:)`;

export const findingEscalationTabLabel = (count: number): string =>
  $localize`:@@audit.findings.escalationTab:Escalation (${count}:count:)`;

export const findingDaysOverdueLabel = (days: number): string =>
  days === 1
    ? $localize`:@@audit.findings.dayOverdue:${days}:days: day overdue`
    : $localize`:@@audit.findings.daysOverdue:${days}:days: days overdue`;

export const findingFilesSizeLabel = (count: number, size: string): string => count === 1 ? $localize`:@@audit.findings.fileWithSize:${count}:count: file · ${size}:size:` : $localize`:@@audit.findings.filesWithSize:${count}:count: files · ${size}:size:`;
export const findingDownloadFileLabel = (name: string): string => $localize`:@@audit.findings.downloadFileName:Download ${name}:fileName:`;
export const findingDaysOverdueShortLabel = (days: number): string => $localize`:@@audit.findings.daysOverdueShort:${days}:days:d overdue`;
