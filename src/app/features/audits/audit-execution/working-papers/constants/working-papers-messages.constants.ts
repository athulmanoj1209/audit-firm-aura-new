/* ── User-facing text for the working-papers module ───────────────────── */

export const WORKING_PAPER_TOAST_MESSAGES = {
  Created: $localize`:@@audit.workingPapers.addedSuccessfully:New working paper has been successfully added.`,
  Updated: $localize`:@@audit.workingPapers.updatedSuccessfully:Working paper details have been successfully updated.`,
} as const;

export const WORKING_PAPER_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.workingPapers.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.workingPapers.confirmApprovalMessage:Are you sure you want to approve this working paper? This action cannot be undone.`,
    confirmLabel: $localize`:@@audit.workingPapers.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.workingPapers.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.workingPapers.confirmRejectionMessage:Are you sure you want to reject this working paper? The preparer will be notified.`,
    confirmLabel: $localize`:@@audit.workingPapers.yesReject:Yes, Reject`,
    cancelLabel: $localize`:@@common.cancel:Cancel`,
  },
} as const;

/** Add / Edit / Review Working Paper drawer header copy, by mode. */
export const WORKING_PAPER_DRAWER_HEADERS = {
  Create: {
    Title: $localize`:@@audit.workingPapers.addWorkingPaper:Add Working Paper`,
    Subtitle: $localize`:@@audit.workingPapers.addSubtitle:Create an audit working paper and attach evidence`,
  },
  Edit: {
    Title: $localize`:@@audit.workingPapers.editWorkingPaper:Edit Working Paper`,
    Subtitle: $localize`:@@audit.workingPapers.editSubtitle:Update working paper details`,
  },
  Approve: {
    Title: $localize`:@@audit.workingPapers.reviewWorkingPaper:Review Working Paper`,
    Subtitle: $localize`:@@audit.workingPapers.reviewSubtitle:Review the working paper, add your notes and approve or reject`,
  },
} as const;

export const WORKING_PAPER_SUBMIT_LABELS = {
  Create: $localize`:@@audit.workingPapers.addWorkingPaperUppercase:ADD WORKING PAPER`,
  Edit: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const WORKING_PAPER_FORM_ERRORS = {
  ReviewerNotesRequired: $localize`:@@audit.workingPapers.reviewerNotesRequired:Reviewer notes are required when rejecting a working paper.`,
} as const;

export const WORKING_PAPER_FORM_PLACEHOLDERS = {
  Division: $localize`:@@audit.workingPapers.selectDivision:Select division`,
  CompanyFirst: $localize`:@@audit.workingPapers.selectCompanyFirst:Select a company first`,
  SubDivision: $localize`:@@audit.workingPapers.selectSubDivision:Select sub-division`,
  DivisionFirst: $localize`:@@audit.workingPapers.selectDivisionFirst:Select a division first`,
  NoSubDivisions: $localize`:@@audit.workingPapers.noSubDivisionsForDivision:No sub-divisions for this division`,
  Scope: $localize`:@@audit.workingPapers.selectScope:Select scope`,
  SubDivisionFirst: $localize`:@@audit.workingPapers.selectSubDivisionFirst:Select a sub-division first`,
  Subscope: $localize`:@@audit.workingPapers.selectSubScope:Select sub-scope`,
  ScopeFirst: $localize`:@@audit.workingPapers.selectScopeFirst:Select a scope first`,
  NoSubscopes: $localize`:@@audit.workingPapers.noSubScopesForScope:No sub-scopes for this scope`,
} as const;

export const WORKING_PAPER_SUB_DIVISION_FILTER_PLACEHOLDERS = {
  All: $localize`:@@audit.workingPapers.allSubDivisions:All sub-divisions`,
  None: $localize`:@@audit.workingPapers.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

/** Activate / deactivate tooltips on the list and grid. */
export const WORKING_PAPER_ACTIVE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
} as const;

/** Shown when a value (e.g. a date or reviewer) is missing. */
export const WORKING_PAPER_EMPTY_VALUE = '—';

export const WORKING_PAPER_NO_RESULTS = $localize`:@@common.noResults:No results`;

export const pageRangeLabel = (start: number, end: number, total: number): string =>
  $localize`:@@audit.workingPapers.pageRange:Showing ${start}:start:–${end}:end: of ${total}:total:`;

export const filterChipLabel = (prefix: string, count: number): string =>
  $localize`:@@audit.workingPapers.filterChip:${prefix}:prefix:: ${count}:count:`;

export const taskFilterOptionLabel = (taskId: string, taskTitle: string): string => `${taskId} — ${taskTitle}`;

/** Auditor-dashboard paper label: `<ref>: <title>`. */
export const auditorPaperLabel = (id: string, title: string): string => `${id}: ${title}`;

export const workingPaperFileDownloadTooltip = (name: string, formattedSize: string): string =>
  $localize`:@@audit.workingPapers.fileDownloadTooltip:${name}:fileName: · ${formattedSize}:fileSize: — click to download`;

export const workingPaperMoreFilesLabel = (count: number): string =>
  $localize`:@@audit.workingPapers.moreFiles:${count}:count: more`;

export const workingPaperFileNameDownloadTooltip = (name: string): string =>
  $localize`:@@audit.workingPapers.fileNameDownloadTooltip:${name}:fileName: — click to download`;

export const WORKING_PAPER_FILE_LABELS = {
  ClickToDownload: $localize`:@@audit.workingPapers.clickToDownload:Click to download`,
} as const;

export const workingPaperFilesAttachedLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.workingPapers.oneFileAttached:File Attached`
    : $localize`:@@audit.workingPapers.filesAttached:Files Attached`;

export const workingPaperFilesSizeLabel = (count: number, size: string): string =>
  count === 1
    ? $localize`:@@audit.workingPapers.fileWithSize:${count}:count: file · ${size}:size:`
    : $localize`:@@audit.workingPapers.filesWithSize:${count}:count: files · ${size}:size:`;
