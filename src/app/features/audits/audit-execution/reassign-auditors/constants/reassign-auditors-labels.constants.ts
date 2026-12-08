/* ── Dropdown options & display labels for reassignment values ────────── */

import { AssignmentRoles, ROLE_FILTER_ALL, type AssignmentRole, type RoleFilter } from './reassign-auditors.constants';

export const ASSIGNMENT_ROLE_LABELS: Record<AssignmentRole, string> = {
  [AssignmentRoles.Preparer]: $localize`:@@common.preparer:Preparer`,
  [AssignmentRoles.Reviewer]: $localize`:@@common.reviewer:Reviewer`,
};

export const ROLE_FILTER_OPTIONS: { label: string; value: RoleFilter }[] = [
  { label: $localize`:@@common.allRoles:All roles`, value: ROLE_FILTER_ALL },
  { label: ASSIGNMENT_ROLE_LABELS[AssignmentRoles.Preparer], value: AssignmentRoles.Preparer },
  { label: ASSIGNMENT_ROLE_LABELS[AssignmentRoles.Reviewer], value: AssignmentRoles.Reviewer },
];

export const REASSIGN_JOB_TOGGLE_LABELS = {
  Collapse: $localize`:@@audit.assignment.collapseJobs:Collapse jobs`,
  Expand: $localize`:@@audit.assignment.expandJobs:Expand jobs`,
} as const;

