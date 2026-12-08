/* ── User-facing text for the risk module ─────────────────────────────── */

export const RISK_TOAST_MESSAGES = {
  Added: $localize`:@@audit.risk.addedMessage:New risk has been successfully added.`,
  Updated: $localize`:@@audit.risk.updatedMessage:Risk details have been successfully updated.`,
  Approved: $localize`:@@audit.risk.approvedMessage:Risk has been successfully approved.`,
  ApprovedTitle: $localize`:@@audit.risk.approvedTitle:Risk Approved`,
  Rejected: $localize`:@@audit.risk.rejectedMessage:Risk has been rejected.`,
  RejectedTitle: $localize`:@@audit.risk.rejectedTitle:Risk Rejected`,
} as const;

export const RISK_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.risk.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.risk.confirmApprovalMessage:Are you sure you want to approve this risk? This action cannot be undone.`,
    confirmLabel: $localize`:@@audit.risk.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.risk.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.risk.confirmRejectionMessage:Are you sure you want to reject this risk? The submitter will be notified.`,
    confirmLabel: $localize`:@@audit.risk.yesReject:Yes, Reject`,
  },
} as const;

/** Confirm button of the Risk Register's activate / deactivate dialog. */
export const RISK_BLOCK_CONFIRM_LABELS = {
  Activate: $localize`:@@audit.risk.yesActivate:Yes, Activate`,
  Deactivate: $localize`:@@audit.risk.yesDeactivate:Yes, Deactivate`,
} as const;

export const RISK_DRAWER_TITLES = {
  Review: $localize`:@@audit.risk.reviewRisk:Review Risk`,
  Edit: $localize`:@@audit.risk.editRisk:Edit Risk`,
  Add: $localize`:@@audit.risk.addRisk:Add Risk`,
} as const;

export const RISK_DRAWER_SUBTITLES = {
  Review: $localize`:@@audit.risk.reviewRiskSubtitle:Edit risk details, add your notes and approve or reject`,
  Edit: $localize`:@@audit.risk.editRiskSubtitle:Update risk details and recalculate scores`,
  Add: $localize`:@@audit.risk.addRiskSubtitle:Create a new risk record in the register`,
} as const;

export const RISK_SUBMIT_LABELS = {
  Edit: $localize`:@@common.saveChanges:Save Changes`,
  Add: $localize`:@@audit.risk.addRiskUpper:ADD RISK`,
} as const;

/** Placeholders of the Sub-Division dropdown (form + filter). */
export const RISK_SUB_DIVISION_PLACEHOLDERS = {
  All: $localize`:@@audit.risk.allSubDivisions:All sub-divisions`,
  Select: $localize`:@@audit.risk.selectSubDivision:Select sub-division`,
  None: $localize`:@@audit.risk.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

export const RISK_SEARCH_PLACEHOLDER = $localize`:@@audit.risk.searchPlaceholder:Search by ID, title or owner…`;

/* ── Import Risks dialog ──────────────────────────────────────────────── */

export const RISK_IMPORT_SUBTITLES = {
  Upload: $localize`:@@audit.risk.importUploadSubtitle:Upload a CSV or Excel file to bulk-import risks`,
  Preview: $localize`:@@audit.risk.importPreviewSubtitle:Review and confirm imported data`,
} as const;

export const RISK_IMPORT_PARSE_ERRORS = {
  UnsupportedFile: $localize`:@@audit.risk.importUnsupportedFile:Unsupported file type. Please upload a .csv or .xlsx file.`,
  ReadFailed: $localize`:@@audit.risk.importReadFailed:Could not read file.`,
  NoDataRows: $localize`:@@audit.risk.importNoDataRows:File has no data rows. Download the template and fill in at least one row.`,
  NoSpreadsheetRows: $localize`:@@audit.risk.importNoSpreadsheetRows:Spreadsheet has no data rows.`,
  SheetJsMissing: $localize`:@@audit.risk.importSheetJsMissing:SheetJS (xlsx) library not found. Please use a CSV file or install the xlsx package: npm i xlsx`,
  ExcelParseFailed: $localize`:@@audit.risk.importExcelParseFailed:Failed to parse Excel file. Please use the CSV template instead.`,
} as const;

export const RISK_IMPORT_ROW_ERRORS = {
  TitleRequired: $localize`:@@audit.risk.importRiskTitleRequired:Risk Title is required`,
  DescriptionRequired: $localize`:@@audit.risk.importDescriptionRequired:Description is required`,
  SubDivisionRequired: $localize`:@@audit.risk.importSubDivisionRequired:Sub-Division is required`,
  OwnerRequired: $localize`:@@audit.risk.importOwnerRequired:Owner is required`,
  AuditPlanRequired: $localize`:@@audit.risk.importAuditPlanRequired:Audit Plan is required`,
  ImpactRange: $localize`:@@audit.risk.importImpactRange:Impact must be 1–5`,
  LikelihoodRange: $localize`:@@audit.risk.importLikelihoodRange:Likelihood must be 1–5`,
} as const;

export const invalidRiskTypeMessage = (value: string, allowed: readonly string[]): string =>
  $localize`:@@audit.risk.invalidRiskType:Risk Type "${value}:value:" is invalid. Use: ${allowed.join(', ')}:allowed:`;

export const invalidControlEffectivenessMessage = (value: string, allowed: readonly string[]): string =>
  $localize`:@@audit.risk.invalidControlEffectiveness:Control Effectiveness "${value}:value:" is invalid. Use: ${allowed.join(', ')}:allowed:`;

export const invalidAuditPlanMessage = (value: string): string =>
  $localize`:@@audit.risk.invalidAuditPlan:Audit Plan "${value}:value:" was not found. Use an existing audit plan name.`;

export const invalidRiskStatusMessage =(value: string, allowed: readonly string[]): string =>
  $localize`:@@audit.risk.invalidStatus:Status "${value}:value:" is invalid. Use: ${allowed.join(', ')}:allowed:`;

export const RISK_IMPORTING_LABEL = $localize`:@@audit.risk.importing:Importing…`;

export const importRisksLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.risk.importOneRisk:Import ${count}:count: Risk`
    : $localize`:@@audit.risk.importRisksCount:Import ${count} Risks`;

/* ── Close Risk dialog ────────────────────────────────────────────────── */

export const RISK_CLOSE_MESSAGES = {
  Subtitle: $localize`:@@audit.risk.closeRiskSubtitle:Record why this risk is being closed and attach supporting evidence`,
  Warning: $localize`:@@audit.risk.closeRiskWarning:Closed risks are excluded from active monitoring. They can be reopened by editing the risk status.`,
  RemarksPlaceholder: $localize`:@@audit.risk.closureRemarksPlaceholder:Describe the actions taken and why the risk can be closed…`,
  ReasonPlaceholder: $localize`:@@audit.risk.selectClosureReason:Select closure reason`,
  ClosedByPlaceholder: $localize`:@@audit.risk.selectClosedBy:Select person`,
  DatePlaceholder: $localize`:@@audit.risk.selectDate:Select date`,
  AssessmentHint: $localize`:@@audit.risk.closureAssessmentHint:Record the control effectiveness at closure. The final residual rating is calculated from it and updates the division and subdivision risk rating.`,
  OrgRatingNotFound: $localize`:@@audit.risk.orgRatingNotFound:Not found in organization`,
  EffectivenessPlaceholder: $localize`:@@audit.risk.selectControlEffectiveness:Select control effectiveness`,
  Closing: $localize`:@@audit.risk.closing:Closing…`,
  ConfirmLabel: $localize`:@@audit.risk.closeRisk:Close Risk`,
  ClosedToast: $localize`:@@audit.risk.closedMessage:Risk has been successfully closed.`,
  ClosedToastTitle: $localize`:@@audit.risk.closedTitle:Risk Closed`,
  CompanyPlaceholder: $localize`:@@audit.risk.closure.selectCompany:Select company`,
  DivisionPlaceholder: $localize`:@@audit.risk.closure.selectDivision:Select division`,
  SubDivisionPlaceholder: $localize`:@@audit.risk.closure.selectSubDivision:Select sub-division`,
  RiskPlaceholder: $localize`:@@audit.risk.closure.selectRisk:Select risk`,
  CompanyFirst: $localize`:@@audit.risk.closure.companyFirst:Select a company first`,
  DivisionFirst: $localize`:@@audit.risk.closure.divisionFirst:Select a division first`,
  SubDivisionFirst: $localize`:@@audit.risk.closure.subDivisionFirst:Select a sub-division first`,
  NoCompanies: $localize`:@@audit.risk.closure.noCompanies:No companies with open risks`,
  NoRisks: $localize`:@@audit.risk.closure.noRisks:No open risks here`,
  NoAuditPlan: $localize`:@@audit.risk.closure.noAuditPlan:Not linked to an audit plan`,
  RequiredCompany: $localize`:@@audit.risk.closure.companyRequired:Company is required.`,
  RequiredDivision: $localize`:@@audit.risk.closure.divisionRequired:Division is required.`,
  RequiredSubDivision: $localize`:@@audit.risk.closure.subDivisionRequired:Sub-division is required.`,
  RequiredRisk: $localize`:@@audit.risk.closure.riskRequired:Risk is required.`,
} as const;

/** Number of open risks matching the Locate Risk dropdowns. */
export const riskClosureMatchCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.risk.closure.oneMatch:1 open risk`
    : $localize`:@@audit.risk.closure.matches:${count}:COUNT: open risks`;

/* ── Heat map ─────────────────────────────────────────────────────────── */

export const RISK_HEATMAP_MESSAGES = {
  ExportTitle: $localize`:@@audit.risk.riskHeatMap:Risk Heat Map`,
  Exporting: $localize`:@@audit.risk.exporting:Exporting…`,
  PopupBlocked: $localize`:@@audit.risk.exportPopupBlocked:Please allow pop-ups to export PDF.`,
  ImageLoadFailed: $localize`:@@audit.risk.exportImageLoadFailed:Image failed to load.`,
} as const;

export const risksPlottedLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.risk.oneRiskPlotted:${count}:count: risk plotted`
    : $localize`:@@audit.risk.risksPlotted:${count}:count: risks plotted`;

export const heatCellTooltip = (impact: number, likelihood: number, score: number): string =>
  $localize`:@@audit.risk.heatCellTooltip:Impact ${impact}:impact: × Likelihood ${likelihood}:likelihood: = ${score}:score:`;
