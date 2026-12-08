/* ── User-facing text for the sub-divisions module ─────────────────────── */

export const SUB_DIVISION_ERROR_MESSAGES = {
  Required: $localize`:@@audit.subDivisionOrganization.fieldRequired:This field is required.`,
  Email: $localize`:@@audit.subDivisionOrganization.invalidEmail:Please enter a valid email address.`,
  Invalid: $localize`:@@audit.subDivisionOrganization.invalidValue:Invalid value.`,
} as const;

export const SUB_DIVISION_TOAST_MESSAGES = {
  Added: $localize`:@@audit.subDivisionOrganization.toast.added:New sub-division has been successfully added.`,
  Updated: $localize`:@@audit.subDivisionOrganization.toast.updated:Sub-Division has been successfully updated.`,
  Approved: $localize`:@@audit.subDivisionOrganization.toast.approved:Sub-Division has been approved.`,
  ApprovedTitle: $localize`:@@audit.subDivisionOrganization.toast.approvedTitle:Sub-Division Approved`,
  Rejected: $localize`:@@audit.subDivisionOrganization.toast.rejected:Sub-Division has been rejected.`,
  RejectedTitle: $localize`:@@audit.subDivisionOrganization.toast.rejectedTitle:Sub-Division Rejected`,
} as const;

export const SUB_DIVISION_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.subDivisionOrganization.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.subDivisionOrganization.confirmApprovalMessage:Are you sure you want to approve this sub-division?`,
    confirmLabel: $localize`:@@audit.subDivisionOrganization.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.subDivisionOrganization.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.subDivisionOrganization.confirmRejectionMessage:Are you sure you want to reject this sub-division?`,
    confirmLabel: $localize`:@@audit.subDivisionOrganization.yesReject:Yes, Reject`,
  },
} as const;

