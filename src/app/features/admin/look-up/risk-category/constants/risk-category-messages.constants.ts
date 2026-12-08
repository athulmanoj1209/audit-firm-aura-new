/** Validation messages for the risk-category form. */
export const RISK_CATEGORY_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.riskCategory.nameRequired:Risk category name is required.`,
    minlength: $localize`:@@admin.riskCategory.nameMinLength:Minimum 2 characters required.`,
  },
} as const;
