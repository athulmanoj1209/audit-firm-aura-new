/* ── Scope closure drawer: value sets, options, limits & copy ───────────── */

import { ScopeWorkflowStatuses } from './scope.constants';
import type { ScopeStatus } from '../models/scope-static-data.model';

export const ScopeClosureTypes = {
  Completed: 'completed',
  PartiallyCompleted: 'partially-completed',
  Cancelled: 'cancelled',
  Superseded: 'superseded',
} as const;
export type ScopeClosureType = typeof ScopeClosureTypes[keyof typeof ScopeClosureTypes];

export interface ScopeClosureTypeOption {
  value: ScopeClosureType;
  label: string;
  desc: string;
  icon: string;
}

export const SCOPE_CLOSURE_TYPE_OPTIONS: ScopeClosureTypeOption[] = [
  {
    value: ScopeClosureTypes.Completed,
    label: $localize`:@@audit.scope.closure.type.completed:Completed`,
    desc: $localize`:@@audit.scope.closure.type.completedDesc:All work performed and reported`,
    icon: 'pi-check-circle',
  },
  {
    value: ScopeClosureTypes.PartiallyCompleted,
    label: $localize`:@@audit.scope.closure.type.partiallyCompleted:Partially Completed`,
    desc: $localize`:@@audit.scope.closure.type.partiallyCompletedDesc:Closed with scope limitations`,
    icon: 'pi-exclamation-triangle',
  },
  {
    value: ScopeClosureTypes.Cancelled,
    label: $localize`:@@audit.scope.closure.type.cancelled:Cancelled`,
    desc: $localize`:@@audit.scope.closure.type.cancelledDesc:Withdrawn before completion`,
    icon: 'pi-times-circle',
  },
  {
    value: ScopeClosureTypes.Superseded,
    label: $localize`:@@audit.scope.closure.type.superseded:Superseded`,
    desc: $localize`:@@audit.scope.closure.type.supersededDesc:Covered by another scope or review`,
    icon: 'pi-replay',
  },
];

export const SCOPE_CLOSURE_TYPE_LABELS: Record<ScopeClosureType, string> =
  Object.fromEntries(SCOPE_CLOSURE_TYPE_OPTIONS.map(o => [o.value, o.label])) as Record<ScopeClosureType, string>;

/** Closure types where at least one evidence file (e.g. the final report) is mandatory. */
export const EVIDENCE_REQUIRED_SCOPE_CLOSURE_TYPES: ScopeClosureType[] = [
  ScopeClosureTypes.Completed,
  ScopeClosureTypes.PartiallyCompleted,
];

/** Closure types that record the work's completion date and overall conclusion. */
export const COMPLETION_SCOPE_CLOSURE_TYPES: ScopeClosureType[] = [
  ScopeClosureTypes.Completed,
  ScopeClosureTypes.PartiallyCompleted,
];

export const SCOPE_CLOSURE_CONCLUSION_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@audit.scope.closure.conclusion.satisfactory:Satisfactory`,          value: 'satisfactory' },
  { label: $localize`:@@audit.scope.closure.conclusion.needsImprovement:Needs Improvement`, value: 'needs-improvement' },
  { label: $localize`:@@audit.scope.closure.conclusion.unsatisfactory:Unsatisfactory`,      value: 'unsatisfactory' },
];

/**
 * Workflow statuses a scope can be closed from: past the approval queue and not
 * yet finished. Completed scopes are already at an end state, so they get no
 * closure option (nor do Closed, Pending Review or Rejected ones).
 */
export const CLOSABLE_SCOPE_STATUSES: ScopeStatus[] = [
  ScopeWorkflowStatuses.NotStarted,
  ScopeWorkflowStatuses.Planned,
  ScopeWorkflowStatuses.InProgress,
  ScopeWorkflowStatuses.Overdue,
  ScopeWorkflowStatuses.Approved,
];

/** Order of the drawer's "Locate scope" dropdowns. */
export const SCOPE_CLOSURE_ORG_LEVELS = ['company', 'division', 'subDivision'] as const;
export type ScopeClosureOrgLevel = typeof SCOPE_CLOSURE_ORG_LEVELS[number];

export const SCOPE_CLOSURE_LIMITS = {
  RemarksMax: 1000,
  LimitationsMax: 500,
  CoverageNoteMax: 500,
} as const;

export const SCOPE_CLOSURE_RESULT_TYPE = 'scope-closure' as const;

export const SCOPE_CLOSURE_DRAWER_WIDTH = '680px';

/* ── Copy ─────────────────────────────────────────────────────────────── */

export const SCOPE_CLOSURE_PLACEHOLDERS = {
  Company: $localize`:@@audit.scope.closure.placeholder.company:Select company`,
  Division: $localize`:@@audit.scope.closure.placeholder.division:Select division`,
  CompanyFirst: $localize`:@@audit.scope.closure.placeholder.companyFirst:Select a company first`,
  SubDivision: $localize`:@@audit.scope.closure.placeholder.subDivision:Select sub-division`,
  DivisionFirst: $localize`:@@audit.scope.closure.placeholder.divisionFirst:Select a division first`,
  NoSubDivisions: $localize`:@@audit.scope.closure.placeholder.noSubDivisions:No sub-divisions`,
  Scope: $localize`:@@audit.scope.closure.placeholder.scopeOnly:Select scope`,
  SubDivisionFirst: $localize`:@@audit.scope.closure.placeholder.subDivisionFirst:Select a sub-division first`,
  SubScope: $localize`:@@audit.scope.closure.placeholder.subScope:Select sub-scope (optional)`,
  SubScopeRequired: $localize`:@@audit.scope.closure.placeholder.subScopeRequired:Select sub-scope`,
  ScopeFirst: $localize`:@@audit.scope.closure.placeholder.scopeFirst:Select a scope first`,
  NoSubScopes: $localize`:@@audit.scope.closure.placeholder.noSubScopes:No open sub-scopes`,
} as const;

/** Hints under the Sub-scope dropdown. */
export const SCOPE_CLOSURE_SUB_SCOPE_HINTS = {
  Optional: $localize`:@@audit.scope.closure.subScopeHint:Leave empty to close the scope itself, or pick a sub-scope to close only that sub-scope.`,
  Required: $localize`:@@audit.scope.closure.subScopeRequiredHint:This scope can't be closed itself — pick one of its open sub-scopes.`,
} as const;

/** Option meta when the top-level scope can't be closed itself, only its sub-scopes. */
export const SCOPE_CLOSURE_SUB_SCOPES_ONLY = $localize`:@@audit.scope.closure.subScopesOnly:Only sub-scopes can be closed`;

export const scopeClosureSubScopeCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.scope.closure.subScopeCountOne:1 open sub-scope`
    : $localize`:@@audit.scope.closure.subScopeCountMany:${count}:count: open sub-scopes`;

export const SCOPE_CLOSURE_ERRORS = {
  Company: $localize`:@@audit.scope.closure.error.company:Select a company.`,
  Division: $localize`:@@audit.scope.closure.error.division:Select a division.`,
  SubDivision: $localize`:@@audit.scope.closure.error.subDivision:Select a sub-division.`,
  Scope: $localize`:@@audit.scope.closure.error.scope:Select the scope you want to close.`,
  SubScope: $localize`:@@audit.scope.closure.error.subScope:Select the sub-scope you want to close.`,
  CompletedOn: $localize`:@@audit.scope.closure.error.completedOn:Enter the date the work was completed.`,
  Conclusion: $localize`:@@audit.scope.closure.error.conclusion:Select the overall conclusion.`,
  Limitations: $localize`:@@audit.scope.closure.error.limitations:Describe what could not be covered.`,
  ApprovedBy: $localize`:@@audit.scope.closure.error.approvedBy:Select who approved the cancellation.`,
  SupersededBy: $localize`:@@audit.scope.closure.error.supersededBy:Select the scope that replaces this one.`,
  CoverageNoteMax: $localize`:@@audit.scope.closure.error.coverageNoteMax:Keep the coverage note under ${SCOPE_CLOSURE_LIMITS.CoverageNoteMax}:max: characters.`,
  Evidence: $localize`:@@audit.scope.closure.error.evidence:Attach at least one file (e.g. the final report).`,
  RemarksRequired: $localize`:@@audit.scope.closure.error.remarksRequired:Closure remarks are required.`,
  RemarksMax: $localize`:@@audit.scope.closure.error.remarksMax:Keep remarks under ${SCOPE_CLOSURE_LIMITS.RemarksMax}:max: characters.`,
} as const;

export const SCOPE_CLOSURE_TOAST = {
  Title: $localize`:@@audit.scope.closure.toastTitle:Scope Closed`,
  detail: (name: string, type: string): string =>
    $localize`:@@audit.scope.closure.toastDetail:${name}:name: was closed as ${type}:type:.`,
} as const;

export const scopeClosureMatchCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.scope.closure.matchCountOne:1 open scope`
    : $localize`:@@audit.scope.closure.matchCountMany:${count}:count: open scopes`;

export const scopeClosureOpenWorkNote = (jobs: number, tasks: number, subScopes: number, findings: number): string =>
  $localize`:@@audit.scope.closure.openWorkNote:This scope still has ${jobs}:jobs: open scope job(s), ${tasks}:tasks: open task(s), ${subScopes}:subScopes: open sub-scope(s) and ${findings}:findings: open finding(s). Closing it now leaves them unresolved.`;

/** Why the selected scope cannot be closed yet (open tasks / open sub-scopes). */
export const scopeClosureBlockedNote = (tasks: number, subScopes: number): string =>
  tasks && subScopes
    ? $localize`:@@audit.scope.closure.blockedTasksAndOpenSubScopes:This scope cannot be closed while it has ${tasks}:tasks: open task(s) and ${subScopes}:subScopes: open sub-scope(s). Complete the tasks and close every sub-scope first.`
    : tasks
      ? $localize`:@@audit.scope.closure.blockedTasks:This scope cannot be closed while it has ${tasks}:tasks: open task(s). Complete them first.`
      : $localize`:@@audit.scope.closure.blockedOpenSubScopes:This scope cannot be closed while it has ${subScopes}:subScopes: open sub-scope(s). Close every sub-scope first.`;

/** Why the selected scope cannot be closed yet (linked risks still open). */
export const scopeClosureRisksBlockedNote = (risks: number): string =>
  $localize`:@@audit.scope.closure.risksBlocked:${risks}:risks: risk(s) linked to this scope are still open. Close them in the Risk Register first.`;

export const scopeClosureRiskCountLabel = (total: number, open: number): string =>
  $localize`:@@audit.scope.closure.riskCount:${total}:total: risks · ${open}:open: open`;

export const scopeClosureJobCountLabel =(total: number, open: number): string =>
  $localize`:@@audit.scope.closure.jobCount:${total}:total: jobs · ${open}:open: open`;
