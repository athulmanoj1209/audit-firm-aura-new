/** Validation messages for the audit-frequency form. */
export const AUDIT_FREQUENCY_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.auditFrequency.nameRequired:Audit frequency name is required.`,
    minlength: $localize`:@@admin.auditFrequency.nameMinLength:Minimum 2 characters required.`,
  },
} as const;
