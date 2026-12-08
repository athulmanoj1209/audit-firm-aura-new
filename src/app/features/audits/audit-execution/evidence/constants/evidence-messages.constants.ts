/* ── User-facing text for the evidence module ─────────────────────────── */

export const EVIDENCE_TOAST_MESSAGES = {
  Approved: $localize`:@@audit.evidence.approvedSuccess:The evidence has been approved successfully.`,
  ApprovedTitle: $localize`:@@audit.evidence.evidenceApproved:Evidence Approved`,
  Rejected: $localize`:@@audit.evidence.rejectedMessage:The evidence has been rejected.`,
  RejectedTitle: $localize`:@@audit.evidence.evidenceRejected:Evidence Rejected`,
  Updated: $localize`:@@audit.evidence.updatedSuccess:Evidence details have been successfully updated.`,
  Added: $localize`:@@audit.evidence.addedSuccess:New evidence has been successfully added.`,
} as const;

export const EVIDENCE_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.evidence.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.evidence.confirmApprovalMessage:Are you sure you want to approve this evidence? This action cannot be undone.`,
    confirmLabel: $localize`:@@audit.evidence.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.evidence.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.evidence.confirmRejectionMessage:Are you sure you want to reject this evidence? The submitter will be notified.`,
    confirmLabel: $localize`:@@audit.evidence.yesReject:Yes, Reject`,
  },
} as const;

/** Add / Edit / Review Evidence drawer header copy, by mode. */
export const EVIDENCE_DRAWER_HEADERS = {
  Create: {
    Title: $localize`:@@audit.evidence.addEvidence:Add Evidence`,
    Subtitle: $localize`:@@audit.evidence.addSubtitle:Attach supporting documents to a finding`,
  },
  Edit: {
    Title: $localize`:@@audit.evidence.editEvidence:Edit Evidence`,
    Subtitle: $localize`:@@audit.evidence.editSubtitle:Update evidence details`,
  },
  Approve: {
    Title: $localize`:@@audit.evidence.reviewEvidence:Review Evidence`,
    Subtitle: $localize`:@@audit.evidence.reviewSubtitle:Edit evidence details, add your notes and approve or reject`,
  },
} as const;

export const EVIDENCE_SUBMIT_LABELS = {
  Create: $localize`:@@audit.evidence.addEvidenceUppercase:ADD EVIDENCE`,
  Edit: $localize`:@@audit.evidence.saveChanges:Save Changes`,
} as const;

export const EVIDENCE_FORM_ERRORS = {
  ApproverNotesRequired: $localize`:@@audit.evidence.approverNotesRequired:Approver notes are required when rejecting evidence.`,
} as const;

export const EVIDENCE_SUB_DIVISION_PLACEHOLDERS = {
  All: $localize`:@@audit.evidence.allSubDivisions:All sub-divisions`,
  Select: $localize`:@@audit.evidence.selectSubDivision:Select sub-division`,
  None: $localize`:@@audit.evidence.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

export const EVIDENCE_TASK_PLACEHOLDERS = {
  Select: $localize`:@@audit.evidence.selectTask:Select task`,
  ScopeFirst: $localize`:@@audit.evidence.selectScopeFirst:Select a scope first`,
} as const;

export const filterChipLabel = (prefix: string, count: number): string => $localize`:@@audit.evidence.filterChipCount:${prefix}:prefix:: ${count}:count:`;

export const taskFilterOptionLabel = (taskId: string, taskTitle: string): string => `${taskId} — ${taskTitle}`;

export const evidenceFileDownloadTooltip = (fileName: string, fileSize: string): string => $localize`:@@audit.evidence.fileDownloadTooltip:${fileName}:fileName: · ${fileSize}:fileSize: — click to download`;

export const evidenceFileDownloadSimpleTooltip = (fileName: string): string => $localize`:@@audit.evidence.fileDownloadSimpleTooltip:${fileName}:fileName: — click to download`;

export const EVIDENCE_CLICK_TO_DOWNLOAD_LABEL = $localize`:@@audit.evidence.clickToDownload:Click to download`;

export const filesAttachedLabel = (count: number): string => count === 1 ? $localize`:@@audit.evidence.fileAttached:File Attached` : $localize`:@@audit.evidence.filesAttached:Files Attached`;

export const fileCountLabel = (count: number): string => count === 1 ? $localize`:@@audit.evidence.fileCount:${count}:count: file` : $localize`:@@audit.evidence.filesCount:${count}:count: files`;
