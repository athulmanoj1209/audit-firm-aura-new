/** Validation messages for the sampling-methodology form. */
export const SAMPLING_METHODOLOGY_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.samplingMethodology.nameRequired:Methodology name is required.`,
    minlength: $localize`:@@admin.samplingMethodology.nameMinLength:Minimum 2 characters required.`,
  },
} as const;
