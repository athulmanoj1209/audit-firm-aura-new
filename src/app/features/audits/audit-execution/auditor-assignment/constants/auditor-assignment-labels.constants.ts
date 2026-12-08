/* ── Display labels for auditor-assignment values ─────────────────────── */

import { AssignmentFormControls, AssignmentTypes, type AssignmentType } from './auditor-assignment.constants';

/** Full month names used in generated monthly job labels. */
export const MONTH_FULL_LABELS = [
  $localize`:@@common.january:January`,
  $localize`:@@common.february:February`,
  $localize`:@@common.march:March`,
  $localize`:@@common.april:April`,
  $localize`:@@common.may:May`,
  $localize`:@@common.june:June`,
  $localize`:@@common.july:July`,
  $localize`:@@common.august:August`,
  $localize`:@@common.september:September`,
  $localize`:@@common.october:October`,
  $localize`:@@common.november:November`,
  $localize`:@@common.december:December`,
] as const;

export const ASSIGNMENT_TYPE_LABELS: Record<AssignmentType, string> = {
  [AssignmentTypes.Preparer]: $localize`:@@common.preparer:Preparer`,
  [AssignmentTypes.Reviewer]: $localize`:@@common.reviewer:Reviewer`,
};

/** Field names used in "<field> is required" messages. */
export const ASSIGNMENT_FIELD_LABELS = {
  [AssignmentFormControls.Company]: $localize`:@@common.company:Company`,
  [AssignmentFormControls.Division]: $localize`:@@common.division:Division`,
  [AssignmentFormControls.Subdivision]: $localize`:@@common.subDivision:Sub-Division`,
  [AssignmentFormControls.Scope]: $localize`:@@audit.auditorAssignment.auditScope:Audit Scope`,
  [AssignmentFormControls.Job]: $localize`:@@audit.auditorAssignment.job:Job`,
  [AssignmentFormControls.EstimatedStart]: $localize`:@@audit.auditorAssignment.estimatedStart:Estimated Start`,
  [AssignmentFormControls.EstimatedEnd]: $localize`:@@audit.auditorAssignment.estimatedEnd:Estimated End`,
} as const;
