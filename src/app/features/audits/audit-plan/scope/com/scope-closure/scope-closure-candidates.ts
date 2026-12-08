// Builds what the Close Scope drawer shows for a scope (ScopeClosureCandidate):
// its org path, jobs with their tasks, open work counts, open findings and the
// Risk Register risks linked to it.
// Shared by the scope list (Close scope action) and the admin Closure Requests
// queue (reviewing a scope closure request).

import { AUDITOR_PROFILES } from '@/app/features/audits/organization/divisions/list/division-list.component';
import { MOCK_FINDINGS } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import { isOpenFinding } from '@/app/features/audits/audit-execution/findings/services/audit-finding-data.service';
import { findAuditPlanForScope } from '@/app/features/audits/audit-plan/audit-plan/services/audit-plan-data.service';
import { SCOPE_JOB_SEED } from '@/app/features/audits/audit-plan/scope-job/data/scope-job-static.data';
import { generateJobsForScope } from '@/app/features/audits/audit-plan/scope-job/data/scope-job-generator';
import type { ScopeJob } from '@/app/features/audits/audit-plan/scope-job/models/scope-job.model';
import { generateTasksForJob } from '@/app/features/audits/audit-plan/scope-job/profile/scope-job-profile.component';
import { ScopeTaskStatuses as ScopeJobTaskStatuses } from '@/app/features/audits/audit-plan/scope-job/constants/scope-job.constants';
import { SCOPE_JOB_PERSON_NAMES } from '@/app/features/audits/audit-plan/scope-job/constants/scope-job-labels.constants';
import { divisionAllowsSubDivisions, resolveScopeOrgLabels } from '@/app/shared/utils/no-sub-division-message';
import { risksLinkedToScope } from '@/app/features/audits/audit-plan/risk/services/risk-closure-links.service';

import { AUDIT_SCOPE_STATIC_COMPANIES, findStaticScopeById, subScopesOf } from '../../audit-scope-static-data';
import type { StaticScope } from '../../models/scope-static-data.model';
import type { EnrichedScope } from '../../models/scope-list.model';
import { ScopeLevels, ScopeTaskStatuses, ScopeWorkflowStatuses } from '../../constants/scope.constants';
import { scopeAuditorCountLabel } from '../../constants/scope-labels.constants';
import type { ScopeClosureCandidate, ScopeClosureJob } from './scope-closure.component';

/** The scope fields the drawer needs (the scope list passes its EnrichedScope rows). */
export type ScopeClosureSource = Pick<EnrichedScope,
  'id' | 'name' | 'description' | 'scopeLevel' | 'parentScopeName' | 'org' | 'subDivisionName'
  | 'status' | 'timePeriod' | 'auditors' | 'auditPlanName'>;

/** Active seeded scope jobs grouped by scope id. */
export function seededJobsByScope(): Map<string, ScopeJob[]> {
  const out = new Map<string, ScopeJob[]>();
  for (const job of SCOPE_JOB_SEED) {
    if (!job.isActive) continue;
    out.set(job.scopeId, [...(out.get(job.scopeId) ?? []), job]);
  }
  return out;
}

/** A scope job with its tasks, shaped for the drawer. */
function toClosureJob(job: ScopeJob): ScopeClosureJob {
  return {
    id: job.id, title: job.title, periodLabel: job.periodLabel, periodEnd: job.periodEnd, status: job.status,
    tasks: generateTasksForJob(job).map(t => ({
      id: t.id,
      title: t.title,
      assignee: t.assignedTo
        ? SCOPE_JOB_PERSON_NAMES[t.assignedTo] ?? AUDITOR_PROFILES[t.assignedTo]?.displayName ?? t.assignedTo
        : '—',
      dueDate: t.dueDate,
      status: t.status,
    })),
  };
}

/**
 * Builds the drawer candidate for one scope. Returns null when the scope has
 * no static record or no status. Pass `seededJobs` when building many at once.
 */
export function buildScopeClosureCandidate(
  s: ScopeClosureSource,
  seededJobs: Map<string, ScopeJob[]> = seededJobsByScope(),
): ScopeClosureCandidate | null {
  const record = findStaticScopeById(s.id);
  if (!record || !s.status) return null;
  // Seeded jobs when the scope has any; otherwise one job per audit-frequency
  // period of the scope's own start–end interval.
  const sourceJobs = seededJobs.get(s.id)
    ?? generateJobsForScope(record, s.org.companyName, s.org.divisionName);
  const jobs = [...sourceJobs]
    .sort((a, b) => a.periodStart.getTime() - b.periodStart.getTime())
    .map(toClosureJob);
  // Once a scope has jobs, its work is tracked on the jobs' tasks; otherwise fall back to the scope's own task list.
  const jobTasks = jobs.flatMap(j => j.tasks);
  const totalTasks = jobs.length ? jobTasks.length : (record.tasks ?? []).length;
  const openTasks = jobs.length
    ? jobTasks.filter(t => t.status !== ScopeJobTaskStatuses.Completed).length
    : (record.tasks ?? []).filter(t => t.status !== ScopeTaskStatuses.Completed).length;
  const isSub = s.scopeLevel === ScopeLevels.SubScope;
  // Findings reference their scope/sub-scope by name (no id link in the mock data).
  const openFindings = MOCK_FINDINGS.filter(f =>
    isOpenFinding(f) && (isSub ? f.subscope === s.name : f.scope === s.name)).length;
  return {
    id: s.id,
    name: s.name,
    description: s.description,
    scopeLevel: s.scopeLevel,
    parentScopeId: record.parentScopeId ?? undefined,
    parentScopeName: s.parentScopeName,
    company: s.org.companyName,
    division: s.org.divisionName,
    subDivision: s.subDivisionName ?? '',
    status: s.status,
    timePeriod: s.timePeriod,
    auditors: s.auditors,
    auditPlanName: s.auditPlanName,
    totalTasks,
    openTasks,
    openSubScopeIds: isSub ? [] : openSubScopeIds(s.id),
    openFindings,
    jobs,
    risks: risksLinkedToScope({ id: s.id, name: s.name, company: s.org.companyName }),
  };
}

/** Ids of a scope's sub-scopes that are not closed yet. */
export function openSubScopeIds(scopeId: string): string[] {
  return subScopesOf(scopeId)
    .filter(sub => sub.workflowStatus !== ScopeWorkflowStatuses.Closed)
    .map(sub => sub.id);
}

/** Where a static scope sits, using the scope list's inclusion rules. */
interface LocatedScope {
  scope: StaticScope;
  companyId: string;
  divisionCode: string;
  /** null for a division-level scope. */
  subDivisionName: string | null;
}

function listedStaticScopes(): LocatedScope[] {
  const out: LocatedScope[] = [];
  for (const companyRec of AUDIT_SCOPE_STATIC_COMPANIES) {
    for (const division of companyRec.divisions) {
      for (const scope of division.scopes ?? []) {
        if (division.hasSubDivision && scope.hasSubDivision !== false) continue;
        out.push({ scope, companyId: companyRec.id, divisionCode: division.divisionCode, subDivisionName: null });
      }
      if (!divisionAllowsSubDivisions(division.divisionCode, companyRec.id)) continue;
      for (const dept of division.subDivisions) {
        for (const scope of dept.scopes) {
          out.push({ scope, companyId: companyRec.id, divisionCode: division.divisionCode, subDivisionName: dept.subDivisionName });
        }
      }
    }
  }
  return out;
}

/**
 * Drawer sources for every scope the scope list shows, read straight from the
 * static data (for callers without the scope list's rows).
 */
export function listScopeClosureSources(): ScopeClosureSource[] {
  return listedStaticScopes().map(toSource);
}

/**
 * Drawer sources of every listed scope and sub-scope, grouped by the id of the
 * audit plan each one belongs to (same plan the scope list's "Audit Plan"
 * column shows). Used by the Close Audit Plan drawer.
 */
export function scopeClosureSourcesByPlan(): Map<string, ScopeClosureSource[]> {
  const out = new Map<string, ScopeClosureSource[]>();
  for (const loc of listedStaticScopes()) {
    const org = resolveScopeOrgLabels(loc.companyId, loc.divisionCode, loc.subDivisionName);
    const plan = findAuditPlanForScope(loc.scope.auditPlanId, org.companyName, org.divisionName, loc.subDivisionName);
    if (!plan) continue;
    out.set(plan.id, [...(out.get(plan.id) ?? []), toSource(loc)]);
  }
  return out;
}

/** Drawer source for one scope; null when the scope is not listed. */
export function scopeClosureSourceById(id: string): ScopeClosureSource | null {
  const loc = listedStaticScopes().find(l => l.scope.id === id);
  return loc ? toSource(loc) : null;
}

function toSource({ scope, companyId, divisionCode, subDivisionName }: LocatedScope): ScopeClosureSource {
  const org = resolveScopeOrgLabels(companyId, divisionCode, subDivisionName);
  const parent = scope.parentScopeId ? findStaticScopeById(scope.parentScopeId) : undefined;
  const plan = findAuditPlanForScope(scope.auditPlanId, org.companyName, org.divisionName, subDivisionName);
  return {
    id: scope.id,
    name: scope.scopeName,
    description: scope.objective ?? '',
    scopeLevel: scope.parentScopeId ? ScopeLevels.SubScope : ScopeLevels.Scope,
    parentScopeName: parent?.scopeName,
    org,
    subDivisionName,
    status: scope.workflowStatus ?? ScopeWorkflowStatuses.NotStarted,
    timePeriod: `${scope.startDate} - ${scope.endDate}`,
    auditors: scopeAuditorCountLabel(scope.assignedAuditors?.length ?? 0),
    auditPlanName: plan?.planName,
  };
}
