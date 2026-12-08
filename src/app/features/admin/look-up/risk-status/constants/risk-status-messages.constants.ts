/** Validation messages for the risk-status form. */
export const RISK_STATUS_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.riskStatus.nameRequired:Risk status name is required.`,
    minlength: $localize`:@@admin.riskStatus.nameMinLength:Minimum 2 characters required.`,
  },
} as const;
