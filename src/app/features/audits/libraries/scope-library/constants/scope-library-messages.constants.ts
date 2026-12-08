/* ── User-facing text for the scope library module ────────────────────── */

export const SCOPE_LIBRARY_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.scopeLibrary.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.scopeLibrary.approveConfirmation:Are you sure you want to approve this library item?`,
    confirmLabel: $localize`:@@common.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.scopeLibrary.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.scopeLibrary.rejectConfirmation:Are you sure you want to reject this library item?`,
    confirmLabel: $localize`:@@common.yesReject:Yes, Reject`,
  },
} as const;

/** In-drawer p-toast messages (MessageService) after approve / reject. */
export const SCOPE_LIBRARY_APPROVAL_NOTICES = {
  ApprovedSummary: $localize`:@@audit.scopeLibrary.approvedTitle:Scope Item Approved`,
  Approved: $localize`:@@audit.scopeLibrary.approvedMessage:The scope library item has been approved successfully.`,
  RejectedSummary: $localize`:@@audit.scopeLibrary.rejectedTitle:Scope Item Rejected`,
  Rejected: $localize`:@@audit.scopeLibrary.rejectedMessage:The scope library item has been rejected and the submitter notified.`,
} as const;

export const SCOPE_LIBRARY_TOAST_MESSAGES = {
  Added: $localize`:@@audit.scopeLibrary.addedMessage:New scope library item has been successfully added.`,
  Updated: $localize`:@@audit.scopeLibrary.updatedMessage:Scope library item has been successfully updated.`,
} as const;

export const scopeLibrarySubScopeCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.scopeLibrary.subScopeCount:${count}:count: sub scope`
    : $localize`:@@audit.scopeLibrary.subScopesCount:${count}:count: sub scopes`;

export const SCOPE_LIBRARY_SCOPE_MESSAGES = {
  SelectSubDivisionFirst: $localize`:@@audit.scopeLibrary.selectSubDivisionFirst:Select a sub-division first.`,
  SelectDivisionFirst: $localize`:@@audit.scopeLibrary.selectDivisionFirst:Select a division first.`,
  ParentScopeSubDivisionHelp: $localize`:@@audit.scopeLibrary.parentScopeSubDivisionHelp:Scopes under the same sub-division.`,
  ParentScopeDivisionHelp: $localize`:@@audit.scopeLibrary.parentScopeDivisionHelp:Scopes under the same division.`,
  SubScopeSubDivisionHelp: $localize`:@@audit.scopeLibrary.subScopeSubDivisionHelp:Link existing sub-scope library items under the same sub-division to this scope.`,
  SubScopeDivisionHelp: $localize`:@@audit.scopeLibrary.subScopeDivisionHelp:Link existing sub-scope library items under the same division to this scope.`,
} as const;

export const scopeLibraryRequestCompletedLabel = (statusLabel: string): string =>
  $localize`:@@audit.scopeLibrary.requestAlreadyProcessed:This request has already been ${statusLabel}:status:. No further action is required.`;

export const scopeLibraryLinkedSubScopesLabel = (count: number): string =>
  count > 0
    ? $localize`:@@audit.scopeLibrary.subScopesLinkedCount:${count}:count: linked`
    : $localize`:@@common.none:None`;
