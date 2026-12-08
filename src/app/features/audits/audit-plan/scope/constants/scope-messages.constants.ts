/* ── User-facing text for the scope module ─────────────────────────────── */

export const SCOPE_INVALID_FIELD_MESSAGE = $localize`:@@audit.scope.invalidField:Invalid field.`;

/** Validation messages for the Add/Edit scope form, keyed by control → error key. */
export const SCOPE_ERROR_MESSAGES: Record<string, Record<string, string>> = {
  company: { required: $localize`:@@audit.scope.companyRequired:Company / organization is required.` },
  division: { required: $localize`:@@audit.scope.divisionRequired:Division is required.` },
  subDivision: { required: $localize`:@@audit.scope.subDivisionRequired:Sub-division is required — this division has sub-divisions.` },
  auditPlan: { required: $localize`:@@audit.scope.auditPlanRequired:Audit plan is required.` },
  scopeName: {
    required: $localize`:@@audit.scope.scopeNameRequired:Scope name is required.`,
    minlength: $localize`:@@audit.scope.scopeNameMinLength:Scope name must be at least 2 characters.`,
    maxlength: $localize`:@@audit.scope.scopeNameMaxLength:Scope name cannot exceed 200 characters.`,
  },
  scopeType: { required: $localize`:@@audit.scope.scopeTypeRequired:Scope type is required.` },
  linkedSubDivisions: { required: $localize`:@@audit.scope.linkedDepartmentRequired:Please select at least one linked department.` },
  auditFrequency: { required: $localize`:@@audit.scope.auditFrequencyRequired:Audit frequency is required.` },
  modeOfAudit: { required: $localize`:@@audit.scope.modeOfAuditRequired:Mode of audit is required.` },
  samplingMethodology: { required: $localize`:@@audit.scope.samplingMethodologyRequired:Sampling methodology is required.` },
  samplingSize: {
    required: $localize`:@@audit.scope.samplingSizeRequired:Sampling size is required.`,
    min: $localize`:@@audit.scope.samplingSizeMin:Sampling size must be at least 1.`,
  },
  startDate: { required: $localize`:@@audit.scope.startDateRequired:Start date is required.` },
  endDate: {
    required: $localize`:@@audit.scope.endDateRequired:End date is required.`,
    dateRangeInvalid: $localize`:@@audit.scope.endAfterStart:End date must be after start date.`,
  },
  assignedAuditors: { required: $localize`:@@audit.scope.assignedAuditorRequired:Please assign at least one auditor.` },
  assignedReviewers: { required: $localize`:@@audit.scope.assignedReviewerRequired:Please assign at least one reviewer.` },
  objective: { maxlength: $localize`:@@audit.scope.objectiveMaxLength:Objective cannot exceed 500 characters.` },
  estimatedHours: { min: $localize`:@@audit.scope.estimatedHoursMin:Estimated hours must be at least 1.` },
};

/** Validation messages for the sub-scope rows of the scope form. */
export const SCOPE_SUBSCOPE_ERROR_MESSAGES: Record<string, Record<string, string>> = {
  subScopeName: { required: $localize`:@@audit.scope.subScopeNameRequired:Sub-scope name is required.` },
  subScopeType: { required: $localize`:@@audit.scope.subScopeTypeRequired:Sub-scope type is required.` },
  linkedSubDivisions: { required: $localize`:@@audit.scope.linkedSubDivisionRequired:Please select at least one sub-division.` },
  auditFrequency: { required: $localize`:@@audit.scope.auditFrequencyRequired:Audit frequency is required.` },
  modeOfAudit: { required: $localize`:@@audit.scope.modeOfAuditRequired:Mode of audit is required.` },
  samplingMethodology: { required: $localize`:@@audit.scope.samplingMethodologyRequired:Sampling methodology is required.` },
  samplingSize: {
    required: $localize`:@@audit.scope.samplingSizeRequired:Sampling size is required.`,
    min: $localize`:@@audit.scope.samplingSizeMin:Sampling size must be at least 1.`,
  },
  startDate: { required: $localize`:@@audit.scope.startDateRequired:Start date is required.` },
  endDate: { required: $localize`:@@audit.scope.endDateRequired:End date is required.` },
  assignedAuditors: { required: $localize`:@@audit.scope.assignedAuditorRequired:Please assign at least one auditor.` },
  objective: { maxlength: $localize`:@@audit.scope.objectiveMaxLength:Objective cannot exceed 500 characters.` },
  estimatedHours: { min: $localize`:@@audit.scope.estimatedHoursMin:Estimated hours must be at least 1.` },
};

/** Validation messages for the task form (com/scope-task). */
export const SCOPE_TASK_ERROR_MESSAGES: Record<string, Record<string, string>> = {
  taskType: { required: $localize`:@@audit.scope.taskTypeRequired:Task type is required.` },
  taskName: {
    required: $localize`:@@audit.scope.taskNameRequired:Task name is required.`,
    minlength: $localize`:@@audit.scope.taskNameMinLength:Task name must be at least 2 characters.`,
    maxlength: $localize`:@@audit.scope.taskNameMaxLength:Task name cannot exceed 200 characters.`,
  },
  status: { required: $localize`:@@audit.scope.statusRequired:Status is required.` },
  objective: { maxlength: $localize`:@@audit.scope.objectiveMaxLength:Objective cannot exceed 500 characters.` },
  assignedAuditor: { required: $localize`:@@audit.scope.assignAuditorRequired:Please assign an auditor.` },
  startDate: { required: $localize`:@@audit.scope.startDateRequired:Start date is required.` },
  endDate: {
    required: $localize`:@@audit.scope.endDateRequired:End date is required.`,
    endBeforeStart: $localize`:@@audit.scope.endAfterStart:End date must be after start date.`,
  },
  controlRating: { required: $localize`:@@audit.scope.controlRatingRequired:Control rating is required.` },
  riskPriority: { required: $localize`:@@audit.scope.riskPriorityRequired:Risk priority is required.` },
};

/* ── Toasts ───────────────────────────────────────────────────────────── */

export const SCOPE_TOAST_MESSAGES = {
  Added: $localize`:@@audit.scope.addedMessage:Audit scope has been successfully added.`,
  Updated: $localize`:@@audit.scope.updatedMessage:Audit scope has been successfully updated.`,
  Approved: $localize`:@@audit.scope.approvedMessage:Audit scope have been successfully approved.`,
  ApprovedTitle: $localize`:@@audit.scope.approvedTitle:Audit scope approved`,
  Rejected: $localize`:@@audit.scope.rejectedMessage:Audit scope have been rejected.`,
  RejectedTitle: $localize`:@@audit.scope.rejectedTitle:Audit scope rejected`,
} as const;

/** In-drawer p-toast messages (MessageService) on the scope form. */
export const SCOPE_FORM_NOTICES = {
  ValidationSummary: $localize`:@@audit.scope.validationError:Validation Error`,
  FixBeforeProceeding: $localize`:@@audit.scope.fixBeforeProceeding:Please fix all highlighted fields before proceeding.`,
  FixBeforeSubmitting: $localize`:@@audit.scope.fixBeforeSubmitting:Please fix all highlighted fields before submitting.`,
  TasksRequiredSummary: $localize`:@@audit.scope.tasksRequiredTitle:Tasks Required`,
  TasksRequired: $localize`:@@audit.scope.tasksRequired:Please add at least one task before submitting.`,
  InvalidFileTypeSummary: $localize`:@@audit.scope.invalidFileTypeTitle:Invalid file type`,
  invalidFileType: (fileName: string) => $localize`:@@audit.scope.invalidFileType:${fileName}:fileName: must be PDF, DOCX, JPG, PNG, or TXT.`,
  FileTooLargeSummary: $localize`:@@audit.scope.fileTooLargeTitle:File too large`,
  fileTooLarge: (fileName: string, maxMb: number) => $localize`:@@audit.scope.fileTooLarge:${fileName}:fileName: exceeds the ${maxMb}:maxMb: MB limit.`,
} as const;

/** In-drawer p-toast messages on the task form. */
export const SCOPE_TASK_NOTICES = {
  ValidationSummary: $localize`:@@audit.scope.validationError:Validation Error`,
  FixBeforeAdding: $localize`:@@audit.scope.fixBeforeAdding:Please fix all highlighted fields before adding.`,
  UpdatedSummary: $localize`:@@audit.scope.taskUpdated:Task Updated`,
  updated: (taskName: unknown) => $localize`:@@audit.scope.taskUpdatedMessage:"${taskName}:taskName:" has been updated.`,
  AddedSummary: $localize`:@@audit.scope.taskAdded:Task Added`,
  added: (taskName: unknown) => $localize`:@@audit.scope.taskAddedMessage:"${taskName}:taskName:" added to the list.`,
} as const;

/* ── Dialogs & titles ─────────────────────────────────────────────────── */

export const SCOPE_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.scope.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.scope.confirmApprovalMessage:Are you sure you want to approve this audit scope?`,
    confirmLabel: $localize`:@@audit.scope.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.scope.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.scope.confirmRejectionMessage:Are you sure you want to reject this audit scope?`,
    confirmLabel: $localize`:@@audit.scope.yesReject:Yes, Reject`,
  },
} as const;

 

/* ── Listing text ─────────────────────────────────────────────────────── */

