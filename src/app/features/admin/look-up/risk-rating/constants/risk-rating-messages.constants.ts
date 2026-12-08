/** Validation messages for the risk-rating form. */
export const RISK_RATING_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.riskRating.nameRequired:Risk rating name is required.`,
    minlength: $localize`:@@admin.riskRating.nameMinLength:Minimum 2 characters required.`,
  },
} as const;
