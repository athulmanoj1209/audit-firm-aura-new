/** Validation messages for the department-type form. */
export const DEPARTMENT_TYPE_ERROR_MESSAGES = {
  name: {
    required: $localize`:@@admin.departmentType.nameRequired:Department type name is required.`,
    minlength: $localize`:@@admin.departmentType.nameMinLength:Minimum 2 characters required.`,
  },
} as const;