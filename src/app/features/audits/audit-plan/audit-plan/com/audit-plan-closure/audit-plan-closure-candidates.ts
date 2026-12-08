// Builds what the Close Audit Plan drawer shows for a plan: its scopes with
// their sub-scopes, each scope's jobs and tasks, and the findings raised on
// them. Scopes come from the same static scope data the scope list and the
// Close Scope drawer use, so closing scopes there is reflected here.

import { MOCK_FINDINGS } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import type { RichAuditFinding } from '@/app/features/audits/audit-execution/findings/models/audit-finding.model';
import { isOpenFinding } from '@/app/features/audits/audit-execution/findings/services/audit-finding-data.service';
import { FINDING_SEVERITY_RANK } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import type { FindingSeverity, FindingStatus } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { ScopeLevels } from '@/app/features/audits/audit-plan/scope/constants/scope.constants';
import { ScopeJobStatuses } from'@/app/features/audits/audit-plan/scope-job/constants/scope-job.constants';
import type { ScopeClosureCandidate } from '@/app/features/audits/audit-plan/scope/com/scope-closure/scope-closure.component';
import {
  buildScopeClosureCandidate,
  scopeClosureSourcesByPlan,
  seededJobsByScope,
} from '@/app/features/audits/audit-plan/scope/com/scope-closure/scope-closure-candidates';

import { risksLinkedToPlan } from '@/app/features/audits/audit-plan/risk/services/risk-closure-links.service';
import type { ClosureLinkedRisk } from '@/app/features/audits/audit-plan/risk/models/risk.model';

import { periodLabel, planTitle } from '../../services/audit-plan-data.service';
import type { AuditPlan } from '../../models/audit-plan-data.model';
import type { AuditPlanStatus } from '../../constants/audit-plan.constants';
import { FINISHED_SCOPE_STATUSES } from '../../constants/audit-plan-closure.constants';

// ── Contracts ────────────────────────────────────────────────────────────────

/** A finding raised on one of the plan's scopes / sub-scopes. */
export interface AuditPlanClosureFinding {
  id: string;
  title: string;
  severity: FindingSeverity;
  status: FindingStatus;
  isOpen: boolean;
  scopeName: string;
  subScopeName?: string;
  dueDate?: Date;
  owner?: string;
}

/** A risk from the Risk Register linked to the plan (`Risk.auditPlan`). */
export type AuditPlanClosureRisk = ClosureLinkedRisk;

/** A top-level scope of the plan with its sub-scopes and findings. */
export interface AuditPlanClosureScopeNode {
  /** Null when only sub-scopes of a scope outside this plan are linked to it. */
  scope: ScopeClosureCandidate | null;
  /** Id / name of the group: the scope's own, or the outside parent's. */
  id: string;
  name: string;
  subScopes: ScopeClosureCandidate[];
  /** Findings of the scope itself and of its sub-scopes. */
  findings: AuditPlanClosureFinding[];
}

export interface AuditPlanClosureTotals {
  scopes: number;
  openScopes: number;
  subScopes: number;
  openSubScopes: number;
  jobs: number;
  openJobs: number;
  tasks: number;
  openTasks: number;
  findings: number;
  openFindings: number;
  risks: number;
  openRisks: number;
}

/** One audit plan the drawer can close. */
export interface AuditPlanClosureCandidate {
  id: string;
  name: string;
  company: string;
  division: string;
  /** Sub-division names of the plan (empty for a division-level plan). */
  subDivisions: string[];
  status: AuditPlanStatus;
  period: string;
  description?: string;
  scopes: AuditPlanClosureScopeNode[];
  /** Every finding of the plan, open first, then by severity. */
  findings: AuditPlanClosureFinding[];
  /** Risks linked to the plan, open first, then by residual score. */
  risks: AuditPlanClosureRisk[];
  totals: AuditPlanClosureTotals;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

export function isFinishedScope(s: ScopeClosureCandidate): boolean {
  return FINISHED_SCOPE_STATUSES.includes(s.status);
}

/** True when the plan still has an open scope, sub-scope, scope job, task, finding or risk — it can't be closed then. */
export function hasOpenWork(t: AuditPlanClosureTotals): boolean {
  return !!(t.openScopes || t.openSubScopes || t.openJobs || t.openTasks || t.openFindings || t.openRisks);
}

/** True when the plan's scopes, jobs, tasks or findings are still open (risks aside). */
export function hasOpenScopeWork(t: AuditPlanClosureTotals): boolean {
  return !!(t.openScopes || t.openSubScopes || t.openJobs || t.openTasks || t.openFindings);
}

function toFinding(f: RichAuditFinding): AuditPlanClosureFinding {
  return {
    id: f.id,
    title: f.title,
    severity: f.severity,
    status: f.status,
    isOpen: isOpenFinding(f),
    scopeName: f.scope ?? '',
    subScopeName: f.subscope,
    dueDate: f.dueDate,
    owner: f.owner?.fullName,
  };
}

/** Open first, then most severe first, then by id. */
function compareFindings(a: AuditPlanClosureFinding, b: AuditPlanClosureFinding): number {
  if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;
  const bySeverity = (FINDING_SEVERITY_RANK[b.severity] ?? 0) - (FINDING_SEVERITY_RANK[a.severity] ?? 0);
  return bySeverity || a.id.localeCompare(b.id, undefined, { numeric: true });
}

/**
 * Findings of a scope node. Findings reference their scope / sub-scope by
 * name only (same rule as the Close Scope drawer).
 */
function findingsFor(scopeName: string | null, subScopeNames: string[]): AuditPlanClosureFinding[] {
  const subs = new Set(subScopeNames);
  return MOCK_FINDINGS
    .filter(f => (scopeName !== null && f.scope === scopeName) || (!!f.subscope && subs.has(f.subscope)))
    .map(toFinding)
    .sort(compareFindings);
}

function totalsOf(
  nodes: AuditPlanClosureScopeNode[], findings: AuditPlanClosureFinding[], risks: AuditPlanClosureRisk[],
): AuditPlanClosureTotals {
  const scopes = nodes.flatMap(n => (n.scope ? [n.scope] : []));
  const subScopes = nodes.flatMap(n => n.subScopes);
  const all = [...scopes, ...subScopes];
  const jobs = all.flatMap(s => s.jobs);
  return {
    scopes: scopes.length,
    openScopes: scopes.filter(s => !isFinishedScope(s)).length,
    subScopes: subScopes.length,
    openSubScopes: subScopes.filter(s => !isFinishedScope(s)).length,
    jobs: jobs.length,
    openJobs: jobs.filter(j => j.status !== ScopeJobStatuses.Completed).length,
    tasks: all.reduce((n, s) => n + s.totalTasks, 0),
    openTasks: all.reduce((n, s) => n + s.openTasks, 0),
    findings: findings.length,
    openFindings: findings.filter(f => f.isOpen).length,
    risks: risks.length,
    openRisks: risks.filter(r => r.isOpen).length,
  };
}

// ── Builders ─────────────────────────────────────────────────────────────────

/** Groups a plan's scopes and sub-scopes into scope nodes (sorted by name). */
function scopeNodes(candidates: ScopeClosureCandidate[]): AuditPlanClosureScopeNode[] {
  const byId = new Map<string, AuditPlanClosureScopeNode>();
  for (const s of candidates) {
    if (s.scopeLevel !== ScopeLevels.Scope) continue;
    byId.set(s.id, { scope: s, id: s.id, name: s.name, subScopes: [], findings: [] });
  }
  for (const sub of candidates) {
    if (sub.scopeLevel !== ScopeLevels.SubScope) continue;
    const parentId = sub.parentScopeId ?? sub.id;
    let node = byId.get(parentId);
    if (!node) {
      node = { scope: null, id: parentId, name: sub.parentScopeName ?? parentId, subScopes: [], findings: [] };
      byId.set(parentId, node);
    }
    node.subScopes.push(sub);
  }
  const nodes = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
  for (const n of nodes) {
    n.subScopes.sort((a, b) => a.name.localeCompare(b.name));
    n.findings = findingsFor(n.scope?.name ?? null, n.subScopes.map(s => s.name));
  }
  return nodes;
}

/**
 * Builds the drawer candidates for the given plans. Scope data is read once and
 * shared by every plan.
 */
export function buildAuditPlanClosureCandidates(plans: AuditPlan[]): AuditPlanClosureCandidate[] {
  const sourcesByPlan = scopeClosureSourcesByPlan();
  const seededJobs = seededJobsByScope();
  return plans.map(plan => {
    const candidates = (sourcesByPlan.get(plan.id) ?? [])
      .map(src => buildScopeClosureCandidate(src, seededJobs))
      .filter((c): c is ScopeClosureCandidate => !!c);
    const nodes = scopeNodes(candidates);
    const findings = dedupeFindings(nodes.flatMap(n => n.findings)).sort(compareFindings);
    const risks = risksLinkedToPlan(plan.id);
    return {
      id: plan.id,
      name: planTitle(plan),
      company: plan.organizationName,
      division: plan.divisionName,
      subDivisions: plan.subDivisions.filter(d => !d.isDivisionLevel).map(d => d.name),
      status: plan.status,
      period: periodLabel(plan),
      description: plan.description,
      scopes: nodes,
      findings,
      risks,
      totals: totalsOf(nodes, findings, risks),
    };
  });
}

function dedupeFindings(list: AuditPlanClosureFinding[]): AuditPlanClosureFinding[] {
  const seen = new Set<string>();
  return list.filter(f => (seen.has(f.id) ? false : (seen.add(f.id), true)));
}
