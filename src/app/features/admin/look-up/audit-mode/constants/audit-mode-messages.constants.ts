/** Validation messages for the audit-mode form. */
export const AUDIT_MODE_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.auditMode.nameRequired:Audit mode name is required.`,
    minlength: $localize`:@@admin.auditMode.nameMinLength:Minimum 2 characters required.`,
  },
} as const;
