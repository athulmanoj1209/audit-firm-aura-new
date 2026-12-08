import { ScopeJobControlRatings, ScopeTaskPriorities, ScopeTaskStatuses } from '../../scope-job/constants/scope-job.constants';

export { ScopeJobControlRatings, ScopeTaskPriorities, ScopeTaskStatuses };
export type { ScopeJobControlRating, ScopeTaskPriority, ScopeTaskStatus } from '../../scope-job/constants/scope-job.constants';

export const SCOPE_TASK_LIST_PAGE_SIZE = 10;
export const SCOPE_TASK_PAGE_SIZE_OPTIONS: number[] = [10, 25, 50, 100];
export const SCOPE_TASK_ID_SEPARATOR = '-T';

export const SCOPE_TASK_CHECKLIST_ITEMS = [
    $localize`:@@audit.scope.verifyAuthorizationControls:Verify authorization controls`, $localize`:@@audit.scope.reviewAccessLogs:Review access logs`, $localize`:@@audit.scope.testPasswordPolicies:Test password policies`,
    $localize`:@@audit.scope.checkSegregationOfDuties:Check segregation of duties`, $localize`:@@audit.scope.validateDataRetention:Validate data retention`, $localize`:@@audit.scope.confirmBackupProcedures:Confirm backup procedures`,
    $localize`:@@audit.scopeJob.reviewAuditTrail:Review audit trail`, $localize`:@@audit.scopeJob.verifyUserAccessRights:Verify user access rights`, $localize`:@@audit.scopeJob.testChangeManagement:Test change management`, $localize`:@@audit.scopeJob.reviewIncidentReports:Review incident reports`,
] as const;

export const SCOPE_TASK_TAGS = [
    $localize`:@@audit.scope.criticalRisk:Critical Risk`,
    $localize`:@@audit.scope.highRisk:High Risk`,
    $localize`:@@audit.scope.mediumRisk:Medium Risk`,
    $localize`:@@audit.scope.lowRisk:Low Risk`,
    $localize`:@@audit.scopeJob.coreControl:Core Control`,
    $localize`:@@audit.scopeJob.evidenceReview:Evidence Review`,
] as const;

export const SCOPE_TASK_NO_OBJECTIVE_LABEL = $localize`:@@audit.scopeTask.noObjectiveProvided:No objective provided.`;
