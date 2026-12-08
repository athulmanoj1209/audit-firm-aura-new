/* ── User-facing text for the RFI library module ──────────────────────── */

export const RFI_LIBRARY_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.rfiLibrary.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.rfiLibrary.approveConfirmation:Are you sure you want to approve this RFI library item?`,
    confirmLabel: $localize`:@@common.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.rfiLibrary.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.rfiLibrary.rejectConfirmation:Are you sure you want to reject this RFI library item?`,
    confirmLabel: $localize`:@@common.yesReject:Yes, Reject`,
  },
} as const;

export const RFI_LIBRARY_TOAST_MESSAGES = {
  Approved: $localize`:@@audit.rfiLibrary.approvedMessage:The RFI library item has been approved successfully.`,
  ApprovedTitle: $localize`:@@audit.rfiLibrary.approvedTitle:RFI Approved`,
  Rejected: $localize`:@@audit.rfiLibrary.rejectedMessage:The RFI library item has been rejected and the submitter notified.`,
  RejectedTitle: $localize`:@@audit.rfiLibrary.rejectedTitle:RFI Rejected`,
  Added: $localize`:@@audit.rfiLibrary.addedMessage:New RFI library item has been successfully added.`,
  Updated: $localize`:@@audit.rfiLibrary.updatedMessage:RFI library item has been successfully updated.`,
} as const;

export const rfiLibraryRequestCompletedLabel = (statusLabel: string): string =>
  $localize`:@@audit.rfiLibrary.requestAlreadyProcessed:This request has already been ${statusLabel}:status:. No further action is required.`;

export const rfiLibraryRemoveTagLabel = (tag: string): string =>
  $localize`:@@audit.rfiLibrary.removeTag:Remove ${tag}:tag:`;

export const rfiLibraryPriorityWithLabel = (priorityLabel: string): string =>
  $localize`:@@audit.rfiLibrary.priorityLabel:${priorityLabel}:priority: Priority`;
