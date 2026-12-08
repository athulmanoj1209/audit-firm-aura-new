/* ── Dropdown options, display labels, icons & severities for scope-job values
 * The label maps used across the list / profile / edit / status-update
 * screens are derived from the dropdown options below, so a code always
 * resolves to the same text everywhere.
 */

import {
  ScopeJobControlRatings,
  ScopeJobFilterKeys,
  ScopeJobFrequencies,
  ScopeJobModesOfAudit,
  ScopeJobOverallRatings,
  ScopeJobSortDirections,
  ScopeJobStatuses,
  ScopeTaskPriorities,
  ScopeTaskStatuses,
  SubScopeRisks,
  type ScopeJobControlRating,
  type ScopeJobFilterKey,
  type ScopeJobFrequency,
  type ScopeJobModeOfAudit,
  type ScopeJobOverallRating,
  type ScopeJobSortDirection,
  type ScopeJobStatus,
  type ScopeTaskPriority,
  type ScopeTaskStatus,
  type SubScopeRisk,
} from './scope-job.constants';

export type ScopeJobTagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

export interface ScopeJobOption<T = string> {
  label: string;
  value: T;
}

/** Card option (status / rating pickers) with a description and icon. */
export interface ScopeJobCardOption<T = string> extends ScopeJobOption<T> {
  desc: string;
  icon: string;
}

const toLabelMap = <T extends string>(options: ScopeJobOption<T>[]): Record<T, string> =>
  Object.fromEntries(options.map(o => [o.value, o.label])) as Record<T, string>;

/* ── Dropdown options ─────────────────────────────────────────────────── */

export const SCOPE_JOB_STATUS_OPTIONS: ScopeJobOption<ScopeJobStatus>[] = [
  { label: $localize`:@@common.pending:Pending`,     value: ScopeJobStatuses.Pending    },
  { label: $localize`:@@common.inProgress:In Progress`, value: ScopeJobStatuses.InProgress },
  { label: $localize`:@@common.completed:Completed`,   value: ScopeJobStatuses.Completed  },
  { label: $localize`:@@common.overdue:Overdue`,     value: ScopeJobStatuses.Overdue    },
];

export const SCOPE_JOB_FREQUENCY_OPTIONS: ScopeJobOption<ScopeJobFrequency>[] = [
  { label: $localize`:@@audit.scope.monthly:Monthly`,   value: ScopeJobFrequencies.Monthly   },
  { label: $localize`:@@audit.scope.quarterly:Quarterly`, value: ScopeJobFrequencies.Quarterly },
  { label: $localize`:@@audit.scope.annually:Annually`,  value: ScopeJobFrequencies.Annually  },
];

export const SCOPE_JOB_MODE_OF_AUDIT_OPTIONS: ScopeJobOption<ScopeJobModeOfAudit>[] = [
  { label: $localize`:@@audit.scope.full:Full`,       value: ScopeJobModesOfAudit.Full       },
  { label: $localize`:@@audit.scope.limited:Limited`,    value: ScopeJobModesOfAudit.Limited    },
  { label: $localize`:@@audit.scope.thematic:Thematic`,   value: ScopeJobModesOfAudit.Thematic   },
  { label: $localize`:@@audit.scope.followUp:Follow-up`,  value: ScopeJobModesOfAudit.FollowUp   },
  { label: $localize`:@@audit.scope.continuous:Continuous`, value: ScopeJobModesOfAudit.Continuous },
];

export const SCOPE_TASK_STATUS_OPTIONS: ScopeJobOption<ScopeTaskStatus>[] = [
  { label: $localize`:@@common.open:Open`,        value: ScopeTaskStatuses.Open       },
  { label: $localize`:@@common.inProgress:In Progress`, value: ScopeTaskStatuses.InProgress },
  { label: $localize`:@@common.completed:Completed`,   value: ScopeTaskStatuses.Completed  },
  { label: $localize`:@@common.overdue:Overdue`,     value: ScopeTaskStatuses.Overdue    },
];

export const SCOPE_TASK_PRIORITY_OPTIONS: ScopeJobOption<ScopeTaskPriority>[] = [
  { label: $localize`:@@common.low:Low`,      value: ScopeTaskPriorities.Low      },
  { label: $localize`:@@common.medium:Medium`,   value: ScopeTaskPriorities.Medium   },
  { label: $localize`:@@common.high:High`,     value: ScopeTaskPriorities.High     },
  { label: $localize`:@@common.critical:Critical`, value: ScopeTaskPriorities.Critical },
];

export const SCOPE_JOB_CONTROL_RATING_OPTIONS: (ScopeJobOption<ScopeJobControlRating> & { icon: string })[] = [
  { label: $localize`:@@audit.scope.strong:Strong`,   value: ScopeJobControlRatings.Strong,   icon: 'pi-shield'               },
  { label: $localize`:@@audit.scope.moderate:Moderate`, value: ScopeJobControlRatings.Moderate, icon: 'pi-minus-circle'         },
  { label: $localize`:@@audit.scope.weak:Weak`,     value: ScopeJobControlRatings.Weak,     icon: 'pi-exclamation-triangle' },
];

export const SCOPE_JOB_CHECKLIST_ITEM_OPTIONS: ScopeJobOption[] = [
  { label: $localize`:@@audit.scope.verifyAuthorizationControls:Verify authorization controls`, value: 'auth_controls'      },
  { label: $localize`:@@audit.scope.reviewAccessLogs:Review access logs`,            value: 'access_logs'        },
  { label: $localize`:@@audit.scope.testPasswordPolicies:Test password policies`,        value: 'password_policies'  },
  { label: $localize`:@@audit.scope.checkSegregationOfDuties:Check segregation of duties`,   value: 'segregation_duties' },
  { label: $localize`:@@audit.scope.validateDataRetention:Validate data retention`,       value: 'data_retention'     },
  { label: $localize`:@@audit.scope.confirmBackupProcedures:Confirm backup procedures`,     value: 'backup_procedures'  },
  { label: $localize`:@@audit.scopeJob.reviewAuditTrail:Review audit trail`,            value: 'audit_trail'        },
  { label: $localize`:@@audit.scopeJob.verifyUserAccessRights:Verify user access rights`,     value: 'user_access'        },
  { label: $localize`:@@audit.scopeJob.testChangeManagement:Test change management`,        value: 'change_mgmt'        },
  { label: $localize`:@@audit.scopeJob.reviewIncidentReports:Review incident reports`,       value: 'incident_reports'   },
];

/** Auditor / reviewer pickers on the Edit Scope Job drawer. */
export const SCOPE_JOB_PERSON_OPTIONS: ScopeJobOption[] = [
  { label: 'Alice Johnson', value: 'alice' },
  { label: 'Bob Smith',     value: 'bob'   },
  { label: 'Carol White',   value: 'carol' },
  { label: 'David Lee',     value: 'david' },
  { label: 'Emma Davis',    value: 'emma'  },
  { label: 'Frank Miller',  value: 'frank' },
  { label: 'Grace Wilson',  value: 'grace' },
  { label: 'Henry Brown',   value: 'henry' },
];

/** Status cards on the status-update drawer (job target). */
export const SCOPE_JOB_STATUS_UPDATE_OPTIONS: ScopeJobCardOption<ScopeJobStatus>[] = [
  { value: ScopeJobStatuses.Pending,    label: $localize`:@@common.pending:Pending`,     desc: $localize`:@@audit.scopeJob.notYetStarted:Not yet started`,            icon: 'pi-clock'              },
  { value: ScopeJobStatuses.InProgress, label: $localize`:@@common.inProgress:In Progress`, desc: $localize`:@@audit.scopeJob.currentlyBeingWorkedOn:Currently being worked on`,  icon: 'pi-spin pi-spinner'    },
  { value: ScopeJobStatuses.Completed,  label: $localize`:@@common.completed:Completed`,   desc: $localize`:@@audit.scopeJob.allTasksFinished:All tasks finished`,          icon: 'pi-check-circle'       },
  { value: ScopeJobStatuses.Overdue,    label: $localize`:@@common.overdue:Overdue`,     desc: $localize`:@@audit.scopeJob.pastDeadlineNeedsAction:Past deadline, needs action`, icon: 'pi-exclamation-circle' },
];

/** Status cards on the status-update drawer (task target). */
export const SCOPE_TASK_STATUS_UPDATE_OPTIONS: ScopeJobCardOption<ScopeTaskStatus>[] = [
  { value: ScopeTaskStatuses.Open,       label: $localize`:@@common.open:Open`,        desc: $localize`:@@audit.scopeJob.taskQueued:Task is queued`,  icon: 'pi-circle'             },
  { value: ScopeTaskStatuses.InProgress, label: $localize`:@@common.inProgress:In Progress`, desc: $localize`:@@audit.scopeJob.beingWorkedOn:Being worked on`, icon: 'pi-spin pi-spinner'    },
  { value: ScopeTaskStatuses.Completed,  label: $localize`:@@common.completed:Completed`,   desc: $localize`:@@audit.scopeJob.taskFinished:Task is finished`, icon: 'pi-check-circle'      },
  { value: ScopeTaskStatuses.Overdue,    label: $localize`:@@common.overdue:Overdue`,     desc: $localize`:@@audit.scopeJob.pastDueDate:Past due date`,   icon: 'pi-exclamation-circle' },
];

export const SCOPE_JOB_OVERALL_RATING_OPTIONS: ScopeJobCardOption<ScopeJobOverallRating>[] = [
  { value: ScopeJobOverallRatings.Satisfactory,     label: $localize`:@@audit.scopeJob.satisfactory:Satisfactory`,      desc: $localize`:@@audit.scopeJob.auditMetExpectations:Audit met all expectations`,           icon: 'pi-check-circle'       },
  { value: ScopeJobOverallRatings.NeedsImprovement, label: $localize`:@@audit.scopeJob.needsImprovement:Needs Improvement`, desc: $localize`:@@audit.scopeJob.areasRequireAttention:Some areas require further attention`, icon: 'pi-exclamation-circle' },
  { value: ScopeJobOverallRatings.Unsatisfactory,   label: $localize`:@@audit.scopeJob.unsatisfactory:Unsatisfactory`,    desc: $localize`:@@audit.scopeJob.didNotMeetStandards:Did not meet required standards`,      icon: 'pi-times-circle'       },
];

/* ── Label maps (code → display text) ─────────────────────────────────── */

export const SCOPE_JOB_STATUS_LABELS = toLabelMap(SCOPE_JOB_STATUS_OPTIONS);

export const SCOPE_JOB_FREQUENCY_LABELS = toLabelMap(SCOPE_JOB_FREQUENCY_OPTIONS);

export const SCOPE_JOB_MODE_OF_AUDIT_LABELS = toLabelMap(SCOPE_JOB_MODE_OF_AUDIT_OPTIONS);

export const SCOPE_TASK_STATUS_LABELS = toLabelMap(SCOPE_TASK_STATUS_OPTIONS);

export const SCOPE_TASK_PRIORITY_LABELS = toLabelMap(SCOPE_TASK_PRIORITY_OPTIONS);

export const SCOPE_JOB_CONTROL_RATING_LABELS = toLabelMap(SCOPE_JOB_CONTROL_RATING_OPTIONS);

/** Auditor / reviewer id → display name. */
export const SCOPE_JOB_PERSON_NAMES: Record<string, string> = toLabelMap(SCOPE_JOB_PERSON_OPTIONS);

export const SUBSCOPE_RISK_LABELS: Record<SubScopeRisk, string> = {
  [SubScopeRisks.High]: $localize`:@@common.high:High`,
  [SubScopeRisks.Medium]: $localize`:@@common.medium:Medium`,
  [SubScopeRisks.Low]: $localize`:@@common.low:Low`,
};

/** Task status wording on the auditor dashboard's "My Tasks" table. */
export const SCOPE_TASK_DASHBOARD_STATUS_LABELS: Record<ScopeTaskStatus, string> = {
  open: $localize`:@@common.notStarted:Not Started`,
  in_progress: $localize`:@@common.inProgress:In Progress`,
  completed: $localize`:@@common.completed:Completed`,
  overdue: $localize`:@@common.overdue:Overdue`,
};

/** Prefix of each active-filter chip on the Scope Jobs page. */
export const SCOPE_JOB_FILTER_CHIP_LABELS: Record<ScopeJobFilterKey, string> = {
  [ScopeJobFilterKeys.Scopes]: $localize`:@@audit.scope.scope:Scope`,
  [ScopeJobFilterKeys.Statuses]: $localize`:@@common.status:Status`,
  [ScopeJobFilterKeys.Frequencies]: $localize`:@@audit.scopeJob.frequency:Frequency`,
  [ScopeJobFilterKeys.Companies]: $localize`:@@common.company:Company`,
  [ScopeJobFilterKeys.Divisions]: $localize`:@@common.division:Division`,
  [ScopeJobFilterKeys.SubDivisions]: $localize`:@@common.subDivision:Sub-Division`,
  [ScopeJobFilterKeys.Auditors]: $localize`:@@common.auditor:Auditor`,
  [ScopeJobFilterKeys.Period]: $localize`:@@audit.scopeJob.periodRange:Period range`,
};

/** Fallback role shown on the profile drawer's personnel cards. */
export const SCOPE_JOB_DEFAULT_ROLES = {
  Auditor: $localize`:@@common.auditor:Auditor`,
  Reviewer: $localize`:@@common.reviewer:Reviewer`,
} as const;

/* ── Severities & icons ───────────────────────────────────────────────── */

export const SCOPE_JOB_STATUS_SEVERITY: Record<ScopeJobStatus, ScopeJobTagSeverity> = {
  pending: 'secondary',
  in_progress: 'info',
  completed: 'success',
  overdue: 'danger',
};

export const SCOPE_TASK_STATUS_ICONS: Record<ScopeTaskStatus, string> = {
  open: 'pi-circle',
  in_progress: 'pi-spin pi-spinner',
  completed: 'pi-check-circle',
  overdue: 'pi-exclamation-circle',
};

export const SCOPE_JOB_CONTROL_RATING_ICONS: Record<ScopeJobControlRating, string> =
  Object.fromEntries(SCOPE_JOB_CONTROL_RATING_OPTIONS.map(o => [o.value, o.icon])) as Record<ScopeJobControlRating, string>;

/** Sort-arrow icon classes of the list view's column headers. */
export const SCOPE_JOB_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  [ScopeJobSortDirections.Asc]: 'pi-sort-amount-up',
  [ScopeJobSortDirections.Desc]: 'pi-sort-amount-down',
} as const satisfies Record<'Unsorted' | ScopeJobSortDirection, string>;

/* ── Mock task templates ──────────────────────────────────────────────── */

/** Tasks generated for every scope job (first N, see SCOPE_JOB_MOCK_TASK_COUNT). */
export const SCOPE_TASK_TEMPLATES: { title: string; description: string; priority: ScopeTaskPriority }[] = [
  { title: $localize`:@@audit.scopeJob.planningScoping:Planning & Scoping`,       description: $localize`:@@audit.scopeJob.planningScopingDescription:Define audit scope, objectives, and risk areas for the period.`,       priority: 'high'   },
  { title: $localize`:@@audit.scopeJob.riskAssessment:Risk Assessment`,          description: $localize`:@@audit.scopeJob.riskAssessmentDescription:Identify and evaluate inherent and control risks.`,                    priority: 'high'   },
  { title: $localize`:@@audit.scopeJob.controlWalkthrough:Control Walkthrough`,      description: $localize`:@@audit.scopeJob.controlWalkthroughDescription:Walk through key internal controls with process owners.`,              priority: 'medium' },
  { title: $localize`:@@audit.scopeJob.fieldworkExecution:Fieldwork Execution`,      description: $localize`:@@audit.scopeJob.fieldworkExecutionDescription:Perform substantive testing and evidence collection.`,                 priority: 'high'   },
  { title: $localize`:@@audit.scopeJob.evidenceDocumentation:Evidence Documentation`,   description: $localize`:@@audit.scopeJob.evidenceDocumentationDescription:Document all working papers and audit evidence in the repository.`,    priority: 'medium' },
  { title: $localize`:@@audit.scopeJob.controlTesting:Control Testing`,          description: $localize`:@@audit.scopeJob.controlTestingDescription:Test design and operating effectiveness of selected controls.`,        priority: 'medium' },
  { title: $localize`:@@audit.scopeJob.draftReportPreparation:Draft Report Preparation`, description: $localize`:@@audit.scopeJob.draftReportPreparationDescription:Prepare draft findings, recommendations, and management responses.`,  priority: 'medium' },
  { title: $localize`:@@audit.scopeJob.managementReview:Management Review`,        description: $localize`:@@audit.scopeJob.managementReviewDescription:Obtain management sign-off on draft findings and action plans.`,      priority: 'low'    },
  { title: $localize`:@@audit.scopeJob.finalReportIssuance:Final Report Issuance`,    description: $localize`:@@audit.scopeJob.finalReportIssuanceDescription:Issue the final audit report to relevant stakeholders.`,               priority: 'low'    },
  { title: $localize`:@@audit.scopeJob.followUpClosure:Follow-up & Closure`,      description: $localize`:@@audit.scopeJob.followUpClosureDescription:Track implementation of management action plans and close findings.`, priority: 'low'    },
];

export const scopeJobFilterChipLabel = (prefix: string, count: number): string => $localize`:@@audit.scopeJob.filterChip:${prefix}:prefix:: ${count}:count:`;
