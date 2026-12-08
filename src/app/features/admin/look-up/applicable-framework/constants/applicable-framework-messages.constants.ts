export const APPLICABLE_FRAMEWORK_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.applicableFramework.nameRequired:Framework name is required.`,
    minlength: $localize`:@@admin.applicableFramework.nameMinLength:Minimum 2 characters required.`,
  },
  code: {
    required: $localize`:@@admin.applicableFramework.codeRequired:Code is required.`,
  },
  version: {
    required: $localize`:@@admin.applicableFramework.versionRequired:Version is required.`,
  },
  authority: {
    required: $localize`:@@admin.applicableFramework.authorityRequired:Issuing authority is required.`,
  },
} as const;