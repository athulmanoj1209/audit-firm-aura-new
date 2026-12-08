/** Validation messages for the scope-type form. */
export const SCOPE_TYPE_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.scopeType.nameRequired:Scope type name is required.`,
    minlength: $localize`:@@admin.scopeType.nameMinLength:Minimum 2 characters required.`,
  },
} as const;
