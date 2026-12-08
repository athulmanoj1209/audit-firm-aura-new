/* ── User-facing text for the scope-job module ────────────────────────── */

export const SCOPE_JOB_TOAST_MESSAGES = {
  ValidationError: $localize`:@@audit.scopeJob.validationError:Please fix highlighted fields.`,
  ValidationErrorTitle: $localize`:@@audit.scopeJob.validationErrorTitle:Validation Error`,
  Saved: $localize`:@@audit.scopeJob.savedMessage:Scope job updated successfully.`,
  SavedTitle: $localize`:@@audit.scopeJob.savedTitle:Saved`,
  TaskAddedTitle: $localize`:@@audit.scopeJob.taskAddedTitle:Task Added`,
  TaskUpdatedTitle: $localize`:@@audit.scopeJob.taskUpdatedTitle:Task Updated`,
  TaskRemoved: $localize`:@@audit.scopeJob.taskRemovedMessage:Task has been removed.`,
  TaskRemovedTitle: $localize`:@@audit.scopeJob.taskRemovedTitle:Task Removed`,
  StatusUpdatedTitle: $localize`:@@audit.scopeJob.statusUpdatedTitle:Status Updated`,
} as const;

export const taskAddedMessage = (title: string): string => $localize`:@@audit.scopeJob.taskAddedMessage:"${title}:title:" has been added.`;

export const taskUpdatedMessage = (title: string): string => $localize`:@@audit.scopeJob.taskUpdatedMessage:"${title}:title:" has been updated.`;

export const taskStatusUpdatedMessage = (status: string): string =>
  $localize`:@@audit.scopeJob.taskStatusUpdatedMessage:Task status updated to "${status}:status:".`;

export const statusUpdatedMessage = (target: string, statusLabel: string): string =>
  $localize`:@@audit.scopeJob.statusUpdatedMessage:${target}:target: status set to "${statusLabel}:statusLabel:".`;

/** Edit Scope Job drawer — task panel. */
export const SCOPE_JOB_TASK_FORM_TITLES = {
  Edit: $localize`:@@audit.scopeJob.editTask:Edit Task`,
  New: $localize`:@@audit.scopeJob.newTask:New Task`,
} as const;

export const SCOPE_JOB_TASK_FORM_LABELS = {
  AddTask: $localize`:@@audit.scopeJob.addNewTask:Add New Task`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  SaveTask: $localize`:@@audit.scopeJob.saveTask:Save Task`,
  UpdateTask: $localize`:@@audit.scopeJob.updateTask:Update Task`,
} as const;

export const SCOPE_JOB_ACTIVE_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

/** Status-update drawer copy, by target. */
export const SCOPE_JOB_STATUS_UPDATE_LABELS = {
  Job: { Chip: $localize`:@@audit.scopeJob.jobStatusUpdate:Job Status Update`, Target: $localize`:@@audit.scopeJob.job:Job`, Submit: $localize`:@@audit.scopeJob.updateJobStatus:Update Job Status` },
  Task: { Chip: $localize`:@@audit.scopeJob.taskStatusUpdate:Task Status Update`, Target: $localize`:@@audit.scopeJob.task:Task`, Submit: $localize`:@@audit.scopeJob.updateTaskStatus:Update Task Status` },
} as const;

export const SCOPE_JOB_UNKNOWN_TASK_TITLE = $localize`:@@audit.scopeJob.unknownTask:Unknown Task`;

export const SCOPE_JOB_STATUS_UPDATE_ERRORS = {
  NoteRequired: $localize`:@@audit.scopeJob.noteRequired:Note is required.`,
  AuditOverviewRequired: $localize`:@@audit.scopeJob.auditOverviewRequired:Audit Overview is required when marking status as Completed.`,
  TimeSpentRequired: $localize`:@@audit.scopeJob.timeSpentRequired:Time spent is required when completing.`,
} as const;

export const maxCharactersMessage = (max: number): string => $localize`:@@audit.scopeJob.maxCharacters:Maximum ${max}:max: characters.`;

export const minTimeSpentMessage = (min: number): string => $localize`:@@audit.scopeJob.minTimeSpent:Please enter a valid value (min ${min}:min: hours).`;

export const taskTitleLengthMessage = (min: number, max: number): string =>
  $localize`:@@audit.scopeJob.taskTitleLength:Title is required (${min}:min:–${max}:max: characters).`;

/** Relative due-date wording on the auditor dashboard's "My Tasks" table. */
export const SCOPE_TASK_DUE_LABELS = {
  Today: $localize`:@@common.today:Today`,
  Tomorrow: $localize`:@@common.tomorrow:Tomorrow`,
} as const;

export const SCOPE_JOB_SUB_DIVISION_PLACEHOLDERS = {
  All: $localize`:@@audit.scope.allSubDivisions:All sub-divisions`,
  None: $localize`:@@audit.scope.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

/** "1 task" / "3 tasks", "1 day" / "2 days", … */
export const pluralize = (count: number, word: string): string =>
  `${word}${count === 1 ? '' : 's'}`;

export const scopeJobTaskObjective = (title: string): string =>
  $localize`:@@audit.scopeJob.taskObjective:Complete the ${title}:title: activities for this scope job.`;
