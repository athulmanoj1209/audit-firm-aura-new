/* ── User-facing text for the divisions module ─────────────────────────── */

export const DIVISION_INVALID_FIELD_MESSAGE = $localize`:@@audit.divisionOrganization.invalidField:Invalid field.`;

/** Validation messages for the division form, keyed by control → error key. */
export const DIVISION_ERROR_MESSAGES: Record<string, Record<string, string>> = {
  company: { required: $localize`:@@audit.divisionOrganization.companyRequired:Company is required.` },
  divisionName: {
    required: $localize`:@@audit.divisionOrganization.divisionNameRequired:Division name is required.`,
    maxlength: $localize`:@@audit.divisionOrganization.divisionNameMaxLength:Division name cannot exceed 150 characters.`,
    divisionNameNotUnique: $localize`:@@audit.divisionOrganization.divisionNameNotUnique:Division name already exists for this company.`,
  },
  divisionCode: {
    required: $localize`:@@audit.divisionOrganization.divisionCodeRequired:Division code is required.`,
    divisionCodeNotUnique: $localize`:@@audit.divisionOrganization.divisionCodeNotUnique:Division code already exists.`,
  },
  divisionType: { required: $localize`:@@audit.divisionOrganization.divisionTypeRequired:Division type is required.` },
  departmentType: { required: $localize`:@@audit.divisionOrganization.departmentTypeRequired:Department type is required.` },
  status: { required: $localize`:@@audit.divisionOrganization.statusRequired:Status is required.` },
  hasSubDivision: { required: $localize`:@@audit.divisionOrganization.hasSubDivisionRequired:Please choose whether this division has sub-divisions.` },
  licenseNumber: {
    required: $localize`:@@audit.divisionOrganization.licenseNumberRequired:License number is required.`,
    licenseNotUnique: $localize`:@@audit.divisionOrganization.licenseNotUnique:License number already exists for this company.`,
  },
  licenseAuthority: { required: $localize`:@@audit.divisionOrganization.licenseAuthorityRequired:License authority is required.` },
  country: { required: $localize`:@@audit.divisionOrganization.countryRequired:Country is required.` },
  emirateState: { required: $localize`:@@audit.divisionOrganization.emirateStateRequired:Emirate / State is required.` },
  city: { required: $localize`:@@audit.divisionOrganization.cityRequired:City is required.` },
  addressLine1: { required: $localize`:@@audit.divisionOrganization.addressLine1Required:Address Line 1 is required.` },
  divisionManager: { required: $localize`:@@audit.divisionOrganization.divisionManagerRequired:Division manager is required.` },
  primaryContactPerson: { required: $localize`:@@audit.divisionOrganization.primaryContactPersonRequired:Primary contact person is required.` },
  contactEmail: {
    required: $localize`:@@audit.divisionOrganization.contactEmailRequired:Contact email is required.`,
    email: $localize`:@@audit.divisionOrganization.validEmailRequired:Please enter a valid email address.`,
  },
  contactPhone: { required: $localize`:@@audit.divisionOrganization.contactPhoneRequired:Contact phone is required.` },
  riskRating: { required: $localize`:@@audit.divisionOrganization.riskRatingRequired:Risk rating is required.` },
  riskStatus: { required: $localize`:@@audit.divisionOrganization.riskStatusRequired:Risk status is required.` },
  auditStatus: { required: $localize`:@@audit.divisionOrganization.auditStatusRequired:Audit status is required.` },
  sectorActivity: { required: $localize`:@@audit.divisionOrganization.sectorActivityRequired:Sector / Business activity is required.` },
  parentNode: { required: $localize`:@@audit.divisionOrganization.parentNodeRequired:Parent node is required.` },
};

/** Validation messages for the nested sub-division rows of the division form. */
export const DIVISION_SUB_DIVISION_ERROR_MESSAGES: Record<string, Record<string, string>> = {
  subDivisionName: { required: $localize`:@@audit.divisionOrganization.subDivisionNameRequired:Sub-Division name is required.` },
  company: { required: $localize`:@@audit.divisionOrganization.companyRequired:Company is required.` },
  status: { required: $localize`:@@audit.divisionOrganization.statusRequired:Status is required.` },
  riskRating: { required: $localize`:@@audit.divisionOrganization.riskRatingRequired:Risk rating is required.` },
  riskStatus: { required: $localize`:@@audit.divisionOrganization.riskStatusRequired:Risk status is required.` },
  primaryContactPerson: { required: $localize`:@@audit.divisionOrganization.primaryContactPersonRequired:Primary contact person is required.` },
  contactEmail: {
    required: $localize`:@@audit.divisionOrganization.contactEmailRequired:Contact email is required.`,
    email: $localize`:@@audit.divisionOrganization.validEmailRequired:Please enter a valid email address.`,
  },
  contactPhone: { required: $localize`:@@audit.divisionOrganization.contactPhoneRequired:Contact phone is required.` },
};

export const DIVISION_TOAST_MESSAGES = {
  Added: $localize`:@@audit.divisionOrganization.toast.added:New division has been successfully added.`,
  Updated: $localize`:@@audit.divisionOrganization.toast.updated:Division has been successfully updated.`,
  Approved: $localize`:@@audit.divisionOrganization.toast.approved:Division has been successfully approved.`,
  ApprovedTitle: $localize`:@@audit.divisionOrganization.toast.approvedTitle:Division Approved`,
  Rejected: $localize`:@@audit.divisionOrganization.toast.rejected:Division has been rejected.`,
  RejectedTitle: $localize`:@@audit.divisionOrganization.toast.rejectedTitle:Division Rejected`,
} as const;

export const DIVISION_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.divisionOrganization.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.divisionOrganization.confirmApprovalMessage:Are you sure you want to approve this division?`,
    confirmLabel: $localize`:@@audit.divisionOrganization.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.divisionOrganization.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.divisionOrganization.confirmRejectionMessage:Are you sure you want to reject this division?`,
    confirmLabel: $localize`:@@audit.divisionOrganization.yesReject:Yes, Reject`,
  },
} as const;

