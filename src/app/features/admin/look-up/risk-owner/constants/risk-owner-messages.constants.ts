/** Validation messages for the risk-owner form. */
export const RISK_OWNER_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.riskOwner.nameRequired:Risk owner role name is required.`,
    minlength: $localize`:@@admin.riskOwner.nameMinLength:Minimum 2 characters required.`,
  },
} as const;
