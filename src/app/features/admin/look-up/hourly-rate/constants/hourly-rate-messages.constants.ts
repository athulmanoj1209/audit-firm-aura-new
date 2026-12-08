/** Validation messages for the hourly-rate form. */
export const HOURLY_RATE_ERROR_MESSAGES = {
  rate: {
    required: $localize`:@@admin.hourlyRate.rateRequired:Hourly rate is required.`,
    min: $localize`:@@admin.hourlyRate.rateMin:Rate must be a positive amount.`,
  },
} as const;
