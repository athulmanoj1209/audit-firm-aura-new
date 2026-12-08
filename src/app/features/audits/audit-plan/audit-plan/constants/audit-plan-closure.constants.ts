/* ── Close Audit Plan drawer: value sets, options, limits & copy ─────────── */

import { ScopeWorkflowStatuses } from '../../scope/constants/scope.constants';
import type { ScopeStatus } from '../../scope/models/scope-static-data.model';
import {
  ScopeClosureTypes,
  SCOPE_CLOSURE_LIMITS,
  type ScopeClosureType,
} from '../../scope/constants/scope-closure.constants';
import { AuditPlanStatuses, type AuditPlanStatus } from './audit-plan.constants';

/** Same closure types (and stored values) as Close Scope. */
export const AuditPlanClosureTypes = ScopeClosureTypes;
export type AuditPlanClosureType = ScopeClosureType;

export interface AuditPlanClosureTypeOption {
  value: AuditPlanClosureType;
  label: string;
  desc: string;
  icon: string;
}

export const AUDIT_PLAN_CLOSURE_TYPE_OPTIONS: AuditPlanClosureTypeOption[] = [
  {
    value: AuditPlanClosureTypes.Completed,
    label: $localize`:@@audit.scope.closure.type.completed:Completed`,
    desc: $localize`:@@audit.auditPlan.closure.type.completedDesc:Every planned scope executed and reported`,
    icon: 'pi-check-circle',
  },
  {
    value: AuditPlanClosureTypes.PartiallyCompleted,
    label: $localize`:@@audit.scope.closure.type.partiallyCompleted:Partially Completed`,
    desc: $localize`:@@audit.auditPlan.closure.type.partiallyCompletedDesc:Closed with plan limitations`,
    icon: 'pi-exclamation-triangle',
  },
  {
    value: AuditPlanClosureTypes.Cancelled,
    label: $localize`:@@audit.scope.closure.type.cancelled:Cancelled`,
    desc: $localize`:@@audit.auditPlan.closure.type.cancelledDesc:Plan withdrawn before completion`,
    icon: 'pi-times-circle',
  },
  {
    value: AuditPlanClosureTypes.Superseded,
    label: $localize`:@@audit.scope.closure.type.superseded:Superseded`,
    desc: $localize`:@@audit.auditPlan.closure.type.supersededDesc:Replaced by another audit plan`,
    icon: 'pi-replay',
  },
];

export const AUDIT_PLAN_CLOSURE_TYPE_LABELS: Record<AuditPlanClosureType, string> =
  Object.fromEntries(AUDIT_PLAN_CLOSURE_TYPE_OPTIONS.map(o => [o.value, o.label])) as Record<AuditPlanClosureType, string>;

/** Closure types where at least one evidence file (e.g. the annual audit report) is mandatory. */
export const EVIDENCE_REQUIRED_AUDIT_PLAN_CLOSURE_TYPES: AuditPlanClosureType[] = [
  AuditPlanClosureTypes.Completed,
  AuditPlanClosureTypes.PartiallyCompleted,
];

/** Closure types that record the completion date and overall conclusion. */
export const COMPLETION_AUDIT_PLAN_CLOSURE_TYPES: AuditPlanClosureType[] = [
  AuditPlanClosureTypes.Completed,
  AuditPlanClosureTypes.PartiallyCompleted,
];

/**
 * Plan statuses a plan can be closed from. Completed plans are already at an
 * end state, so (like scopes) they get no closure option, nor do Cancelled or
 * Closed ones.
 */
export const CLOSABLE_AUDIT_PLAN_STATUSES: AuditPlanStatus[] = [
  AuditPlanStatuses.Draft,
  AuditPlanStatuses.Planned,
  AuditPlanStatuses.InProgress,
  AuditPlanStatuses.Overdue,
  AuditPlanStatuses.OnHold,
];

/** Scope / sub-scope statuses that count as finished for the plan: anything else blocks closing it. */
export const FINISHED_SCOPE_STATUSES: ScopeStatus[] = [
  ScopeWorkflowStatuses.Closed,
  ScopeWorkflowStatuses.Completed,
];

/** Filter chips of the drawer's Scopes, Findings and Risks lists. */
export const AuditPlanClosureListFilters = {
  All: 'all',
  Open: 'open',
  Closed: 'closed',
} as const;
export type AuditPlanClosureListFilter = typeof AuditPlanClosureListFilters[keyof typeof AuditPlanClosureListFilters];

export const AUDIT_PLAN_CLOSURE_LIST_FILTER_LABELS: Record<AuditPlanClosureListFilter, string> = {
  [AuditPlanClosureListFilters.All]: $localize`:@@common.all:All`,
  [AuditPlanClosureListFilters.Open]: $localize`:@@audit.auditPlan.closure.filterOpen:Open`,
  [AuditPlanClosureListFilters.Closed]: $localize`:@@audit.auditPlan.closure.filterClosed:Closed / Completed`,
};

export const AUDIT_PLAN_CLOSURE_FINDING_FILTER_LABELS: Record<AuditPlanClosureListFilter, string> = {
  [AuditPlanClosureListFilters.All]: $localize`:@@common.all:All`,
  [AuditPlanClosureListFilters.Open]: $localize`:@@audit.auditPlan.closure.filterOpen:Open`,
  [AuditPlanClosureListFilters.Closed]: $localize`:@@audit.auditPlan.closure.findingFilterClosed:Closed`,
};

/** Same limits as Close Scope. */
export const AUDIT_PLAN_CLOSURE_LIMITS = SCOPE_CLOSURE_LIMITS;

export const AUDIT_PLAN_CLOSURE_RESULT_TYPE = 'audit-plan-closure' as const;

export const AUDIT_PLAN_CLOSURE_DRAWER_WIDTH = '760px';

/* ── Copy ─────────────────────────────────────────────────────────────── */

export const AUDIT_PLAN_CLOSURE_LABELS = {
  RowAction: $localize`:@@audit.auditPlan.closure.rowAction:Close audit plan`,
  ClosedBadge: $localize`:@@audit.auditPlan.closure.closedBadge:Closed`,
  PlanPlaceholder: $localize`:@@audit.auditPlan.closure.planPlaceholder:Select audit plan`,
  SubDivisionHint: $localize`:@@audit.auditPlan.closure.subDivisionHint:Narrows the list to plans covering this sub-division.`,
  NoParentScope: $localize`:@@audit.auditPlan.closure.noParentScope:Sub-scopes of a scope outside this plan`,
} as const;

/** Order of the drawer's "Locate audit plan" dropdowns. */
export const AUDIT_PLAN_CLOSURE_ORG_LEVELS = ['company', 'division', 'subDivision'] as const;
export type AuditPlanClosureOrgLevel = typeof AUDIT_PLAN_CLOSURE_ORG_LEVELS[number];

export const auditPlanClosureMatchCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.auditPlan.closure.matchCountOne:1 open plan`
    : $localize`:@@audit.auditPlan.closure.matchCountMany:${count}:count: open plans`;

export const AUDIT_PLAN_CLOSURE_ERRORS = {
  Company: $localize`:@@audit.scope.closure.error.company:Select a company.`,
  Division: $localize`:@@audit.scope.closure.error.division:Select a division.`,
  Plan: $localize`:@@audit.auditPlan.closure.error.plan:Select the audit plan you want to close.`,
  CompletedOn: $localize`:@@audit.scope.closure.error.completedOn:Enter the date the work was completed.`,
  Conclusion: $localize`:@@audit.scope.closure.error.conclusion:Select the overall conclusion.`,
  Limitations: $localize`:@@audit.scope.closure.error.limitations:Describe what could not be covered.`,
  ApprovedBy: $localize`:@@audit.scope.closure.error.approvedBy:Select who approved the cancellation.`,
  SupersededBy: $localize`:@@audit.auditPlan.closure.error.supersededBy:Select the audit plan that replaces this one.`,
  CoverageNoteMax: $localize`:@@audit.scope.closure.error.coverageNoteMax:Keep the coverage note under ${AUDIT_PLAN_CLOSURE_LIMITS.CoverageNoteMax}:max: characters.`,
  Evidence: $localize`:@@audit.auditPlan.closure.error.evidence:Attach at least one file (e.g. the annual audit report).`,
  RemarksRequired: $localize`:@@audit.scope.closure.error.remarksRequired:Closure remarks are required.`,
  RemarksMax: $localize`:@@audit.scope.closure.error.remarksMax:Keep remarks under ${AUDIT_PLAN_CLOSURE_LIMITS.RemarksMax}:max: characters.`,
} as const;

export const AUDIT_PLAN_CLOSURE_TOAST = {
  Title: $localize`:@@audit.auditPlan.closure.toastTitle:Audit Plan Closed`,
  detail: (name: string, type: string): string =>
    $localize`:@@audit.auditPlan.closure.toastDetail:${name}:name: was closed as ${type}:type:.`,
} as const;

export const auditPlanClosureScopeCountLabel = (total: number, open: number): string =>
  $localize`:@@audit.auditPlan.closure.scopeCount:${total}:total: scopes · ${open}:open: open`;

export const auditPlanClosureFindingCountLabel = (total: number, open: number): string =>
  $localize`:@@audit.auditPlan.closure.findingCount:${total}:total: findings · ${open}:open: open`;

export const auditPlanClosureRiskCountLabel = (total: number, open: number): string =>
  $localize`:@@audit.auditPlan.closure.riskCount:${total}:total: risks · ${open}:open: open`;

/** Why the plan cannot be closed yet (linked risks still open). */
export const auditPlanClosureRisksBlockedNote = (risks: number): string =>
  $localize`:@@audit.auditPlan.closure.risksBlocked:${risks}:risks: risk(s) linked to this audit plan are still open. Close them in the Risk Register first.`;

export const auditPlanClosureSubScopeCountLabel =(count: number): string =>
  count === 1
    ? $localize`:@@audit.auditPlan.closure.subScopeCountOne:1 sub-scope`
    : $localize`:@@audit.auditPlan.closure.subScopeCountMany:${count}:count: sub-scopes`;

/** Why the plan cannot be closed yet (scopes, sub-scopes, scope jobs, tasks or findings still open). */
export const auditPlanClosureBlockedNote = (
  scopes: number, subScopes: number, jobs: number, tasks: number, findings: number,
): string =>
  $localize`:@@audit.auditPlan.closure.blocked:This audit plan cannot be closed while ${scopes}:scopes: scope(s), ${subScopes}:subScopes: sub-scope(s), ${jobs}:jobs: scope job(s), ${tasks}:tasks: task(s) and ${findings}:findings: finding(s) are still open. Close or complete them first.`;
