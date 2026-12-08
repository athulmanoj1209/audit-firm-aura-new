/* ── User-facing text for the company module ──────────────────────────── */

export const COMPANY_TOAST_MESSAGES = {
  Added: $localize`:@@audit.companyOrganization.toast.added:New company has been successfully added.`,
  Updated: $localize`:@@audit.companyOrganization.toast.updated:Company details have been successfully updated.`,
  Approved: $localize`:@@audit.companyOrganization.toast.approved:Company details have been successfully approved.`,
  ApprovedTitle: $localize`:@@audit.companyOrganization.toast.approvedTitle:Company Request Approved`,
  Rejected: $localize`:@@audit.companyOrganization.toast.rejected:Company details have been rejected.`,
  RejectedTitle: $localize`:@@audit.companyOrganization.toast.rejectedTitle:Company Request Rejected`,
} as const;

export const COMPANY_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.companyOrganization.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.companyOrganization.confirmApprovalMessage:Are you sure you want to approve this company?`,
    confirmLabel: $localize`:@@audit.companyOrganization.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.companyOrganization.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.companyOrganization.confirmRejectionMessage:Are you sure you want to reject this company?`,
    confirmLabel: $localize`:@@audit.companyOrganization.yesReject:Yes, Reject`,
  },
} as const;

export const COMPANY_DRAWER_TITLES = {
  Review: $localize`:@@audit.companyOrganization.reviewCompany:Review Company`,
  Edit: $localize`:@@audit.companyOrganization.editCompany:Edit Company`,
  Add: $localize`:@@audit.companyOrganization.addCompany:Add Company`,
} as const;

/** Role shown under the primary contact on the company profile. */
export const COMPANY_PRIMARY_CONTACT_ROLE = $localize`:@@audit.companyOrganization.primaryContact:Primary Contact`;

export const COMPANY_PROFILE_LOAD_ERROR = $localize`:@@audit.companyOrganization.profileLoadError:Failed to load company profile`;

export const licenseExpiredLabel = (days: number): string => $localize`:@@audit.companyOrganization.expiredDaysAgo:Expired ${days}:days: days ago`;

export const licenseExpiresInLabel = (days: number): string => $localize`:@@audit.companyOrganization.expiresInDays:Expires in ${days}:days: days`;