// Builds the Closure Requests review queue from CLOSURE_REQUEST_SEEDS
// (../closure-request-static-data.ts) and applies approved closures to the
// source records.
//
// Replace with the API, e.g.:
//   this.closureRequestService.getAll().subscribe(list => this.requests.set(list));

import type { RichAuditFinding } from '@/app/features/audits/audit-execution/findings/models/audit-finding.model';
import { MOCK_FINDINGS, MOCK_PLANS } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import {
  FindingSeverities,
  FindingStatuses,
  type FindingSeverity,
} from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { FOLLOWUP_CLOSURE_RESULT_STATUS } from '@/app/features/audits/follow-up/constants/follow-up-closure.constants';
import { closeStaticScope, findStaticScopeById } from '@/app/features/audits/audit-plan/scope/audit-scope-static-data';
import { CLOSABLE_SCOPE_STATUSES } from '@/app/features/audits/audit-plan/scope/constants/scope-closure.constants';
import type { ScopeLevel } from '@/app/features/audits/audit-plan/scope/constants/scope.constants';
import {
  buildScopeClosureCandidate,
  listScopeClosureSources,
  seededJobsByScope,
  type ScopeClosureSource,
} from '@/app/features/audits/audit-plan/scope/com/scope-closure/scope-closure-candidates';
import { MOCK_PLANS as MOCK_AUDIT_PLANS } from '@/app/features/audits/audit-plan/audit-plan/com/audit-plan-data';
import type { AuditPlan } from '@/app/features/audits/audit-plan/audit-plan/models/audit-plan-data.model';
import { RiskRatings } from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan.constants';
import { CLOSABLE_AUDIT_PLAN_STATUSES } from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan-closure.constants';
import { buildAuditPlanClosureCandidates, hasOpenWork } from '@/app/features/audits/audit-plan/audit-plan/com/audit-plan-closure/audit-plan-closure-candidates';
import { risksStore } from '@/app/features/audits/audit-plan/risk/risk-shared-data';
import { RiskStatuses } from '@/app/features/audits/audit-plan/risk/constants/risk.constants';
import {
  applyClosure,
  buildAssessment,
  riskAssessment,
  type Risk,
  type RiskClosure,
} from '@/app/features/audits/audit-plan/risk/models/risk.model';
import { applyOrgRatings } from '@/app/features/audits/audit-plan/risk/services/risk-org-rating';
import {
  AUDIT_PLAN_SEED_SCAN_LIMIT,
  ClosureRequestTypes,
  PLAN_RISK_SEVERITY,
  RISK_LEVEL_SEVERITY,
  SCOPE_RISK_SEVERITY,
  SCOPE_SEED_SCAN_LIMIT,
} from '../constants/closure-requests.constants';
import type { ClosureRequest, ClosureRequestSeedBase } from '../models/closure-request.model';
import { CLOSURE_REQUEST_SEEDS } from '../closure-request-static-data';

/** Picks `count` open / monitored risks from the shared risk register, in register order. */
function pickRisksForSeeds(count: number, risks: Risk[]): Risk[] {
  if (!count) return [];
  return risks
    .filter(r => r.status === RiskStatuses.Open || r.status === RiskStatuses.Monitored)
    .slice(0, count);
}

/** A plan has no risk rating of its own: it takes its highest-risk scope's. */
function planSeverity(plan: AuditPlan): FindingSeverity {
  const risks = new Set(plan.subDivisions.flatMap(d => d.scopes.map(s => s.risk)));
  const top = [RiskRatings.High, RiskRatings.Medium, RiskRatings.Low].find(r => risks.has(r));
  return top ? PLAN_RISK_SEVERITY[top] : FindingSeverities.Medium;
}

/**
 * Picks `count` closable audit plans, preferring ones with no open scope,
 * sub-scope, scope job, task, finding or linked risk (so their requests can be approved),
 * then any others.
 */
function pickAuditPlansForSeeds(count: number, plans: AuditPlan[]): AuditPlan[] {
  if (!count) return [];
  const closable = plans
    .filter(p => p.isActive !== false && CLOSABLE_AUDIT_PLAN_STATUSES.includes(p.status))
    .slice(0, AUDIT_PLAN_SEED_SCAN_LIMIT);
  const candidates = buildAuditPlanClosureCandidates(closable);
  const ready: AuditPlan[] = [];
  const blocked: AuditPlan[] = [];
  closable.forEach((p, i) => {
    (hasOpenWork(candidates[i].totals) ? blocked : ready).push(p);
  });
  return [...ready, ...blocked].slice(0, count);
}

/**
 * Picks one closable scope per entry of `levels` (scope or sub-scope), in that
 * order, from the loaded scope data. Each level is scanned on its own, so
 * sub-scopes (listed after their division's scopes) are reached too. Scopes
 * with no open work (so their requests can be approved) come first. An entry
 * is undefined when no closable scope of that level is loaded.
 */
function pickScopesForSeeds(levels: ScopeLevel[]): (ScopeClosureSource | undefined)[] {
  if (!levels.length) return [];
  const seededJobs = seededJobsByScope();
  const need = new Map<ScopeLevel, number>();
  for (const l of levels) need.set(l, (need.get(l) ?? 0) + 1);

  const ready = new Map<ScopeLevel, ScopeClosureSource[]>([...need.keys()].map(l => [l, []]));
  const blocked = new Map<ScopeLevel, ScopeClosureSource[]>([...need.keys()].map(l => [l, []]));
  const scanned = new Map<ScopeLevel, number>();
  const done = (l: ScopeLevel) =>
    ready.get(l)!.length >= need.get(l)! || (scanned.get(l) ?? 0) >= SCOPE_SEED_SCAN_LIMIT;

  for (const s of listScopeClosureSources()) {
    const level = s.scopeLevel;
    if (!need.has(level) || done(level)) continue;
    if (!s.status || !CLOSABLE_SCOPE_STATUSES.includes(s.status)) continue;
    scanned.set(level, (scanned.get(level) ?? 0) + 1);
    const c = buildScopeClosureCandidate(s, seededJobs);
    if (!c) continue;
    (c.openTasks === 0 && !c.openSubScopeIds.length ? ready : blocked).get(level)!.push(s);
    if ([...need.keys()].every(done)) break;
  }

  const pools = new Map([...need.keys()].map(l => [l, [...ready.get(l)!, ...blocked.get(l)!]]));
  return levels.map(l => pools.get(l)!.shift());
}

function requestFields(s: ClosureRequestSeedBase) {
  return {
    id: s.id,
    remarks: s.remarks,
    evidence: s.evidence,
    submittedBy: s.submittedBy,
    submittedAt: s.submittedAt,
    status: s.status,
    review: s.review,
  };
}

function orgFields(f: RichAuditFinding) {
  return {
    findingId: f.id,
    findingTitle: f.title,
    severity: f.severity,
    company: f.company ?? '',
    division: f.division ?? '',
    subDivision: f.subDivision ?? '',
  };
}

/**
 * Applies an approved closure to the source record, so the Findings,
 * Follow-up and Scope pages show it closed. A follow-up moves to its outcome's
 * status (and takes the actual completion date); a finding moves to Closed; a
 * scope is closed with the closure record (its sub-scopes must already be closed);
 * a risk is closed in the shared risk register with its final assessment, and
 * its division / sub-division rating is re-derived (same as the Close Risk drawer).
 * Audit plans live in AuditPlanListStore, so the list applies those through
 * AuditPlanClosureService.closePlan instead.
 * Replace with the API call that approves the request.
 */
export function applyApprovedClosure(
  request: ClosureRequest,
  findings: RichAuditFinding[] = MOCK_FINDINGS,
  plans = MOCK_PLANS,
): void {
  if (request.auditPlan) return;
  if (request.risk) {
    const d = request.risk;
    const risk = risksStore().find(r => r.id === request.subjectId);
    if (!risk) return;
    const closure: RiskClosure = {
      reason:           d.reason,
      closureDate:      d.closureDate,
      closedBy:         d.closedBy,
      remarks:          request.remarks,
      evidence:         request.evidence.map(f => ({ name: f.name, size: f.size, url: f.url })),
      previousStatus:   risk.status,
      assessmentBefore: riskAssessment(risk),
      assessmentAfter:  buildAssessment(d.impact, d.likelihood, d.controlEffectiveness),
    };
    risksStore.update(list => list.map(r => (r.id === risk.id ? applyClosure(r, closure) : r)));
    const closed = risksStore().find(r => r.id === risk.id);
    if (closed) applyOrgRatings(risksStore(), closed);
    return;
  }
  if (request.scope) {
    const s = request.scope;
    closeStaticScope(request.subjectId, {
      closureType:      s.closureType,
      remarks:          request.remarks,
      closedAt:         (request.review?.reviewedAt ?? new Date()).toISOString(),
      closedBy:         request.submittedBy,
      completedOn:      s.completedOn?.toISOString(),
      conclusion:       s.conclusion,
      limitations:      s.limitations,
      approvedById:     s.approvedById,
      approvedBy:       s.approvedBy,
      supersededById:   s.supersededById,
      supersededByName: s.supersededByName,
      coverageNote:     s.coverageNote,
      evidence:         request.evidence.map(f => ({ name: f.name, size: f.size })),
    });
  } else if (request.followup) {
    const plan = plans.find(p => p.id === request.subjectId);
    if (!plan) return;
    plan.status = request.followup.newStatus;
    if (request.followup.actualEndDate) plan.endDate = request.followup.actualEndDate;
  } else {
    const finding = findings.find(f => f.id === request.subjectId);
    if (finding) finding.status = FindingStatuses.Closed;
  }
}

/**
 * Builds the closure request queue from CLOSURE_REQUEST_SEEDS. `plans` are the
 * follow-up plans; `auditPlans` are the Audit Plan list's rows; `risks` is the
 * risk register.
 */
export function buildClosureRequests(
  findings: RichAuditFinding[] = MOCK_FINDINGS,
  plans = MOCK_PLANS,
  auditPlans: AuditPlan[] = MOCK_AUDIT_PLANS,
  risks: Risk[] = risksStore(),
): ClosureRequest[] {
  const findingsById = new Map(findings.map(f => [f.id, f]));
  const plansById = new Map(plans.map(p => [p.id, p]));
  const requests: ClosureRequest[] = [];
  // One loaded, closable scope / audit plan per seed of that type, handed out in seed order.
  const scopePicks = pickScopesForSeeds(
    CLOSURE_REQUEST_SEEDS.flatMap(s => (s.type === ClosureRequestTypes.Scope ? [s.level] : [])));
  const auditPlanPicks = pickAuditPlansForSeeds(
    CLOSURE_REQUEST_SEEDS.filter(s => s.type === ClosureRequestTypes.AuditPlan).length, auditPlans);
  const riskPicks = pickRisksForSeeds(
    CLOSURE_REQUEST_SEEDS.filter(s => s.type === ClosureRequestTypes.Risk).length, risks);

  for (const seed of CLOSURE_REQUEST_SEEDS) {
    if (seed.type === ClosureRequestTypes.Risk) {
      const risk = riskPicks.shift();
      if (!risk) continue;
      requests.push({
        ...requestFields(seed),
        type: ClosureRequestTypes.Risk,
        subjectId: risk.id,
        subjectTitle: risk.title,
        findingId: '',
        findingTitle: '',
        severity: RISK_LEVEL_SEVERITY[risk.residualLevel] ?? FindingSeverities.Medium,
        company: risk.company,
        division: risk.division,
        subDivision: risk.subDivision ?? '',
        risk: {
          reason:               seed.details.reason,
          closureDate:          seed.details.closureDate,
          closedBy:             risk.owner,
          impact:               risk.impact,
          likelihood:           seed.details.likelihood ?? risk.likelihood,
          controlEffectiveness: seed.details.controlEffectiveness,
        },
      });
    } else if (seed.type === ClosureRequestTypes.AuditPlan) {
      const plan = auditPlanPicks.shift();
      if (!plan) continue;
      requests.push({
        ...requestFields(seed),
        type: ClosureRequestTypes.AuditPlan,
        subjectId: plan.id,
        subjectTitle: plan.planName,
        findingId: '',
        findingTitle: '',
        severity: planSeverity(plan),
        company: plan.organizationName,
        division: plan.divisionName,
        // A plan covers several sub-divisions, so it has no single one to filter on.
        subDivision: '',
        auditPlan: seed.details,
      });
    } else if (seed.type === ClosureRequestTypes.Finding) {
      const f = findingsById.get(seed.findingId);
      if (!f) continue;
      requests.push({
        ...requestFields(seed), ...orgFields(f),
        type: ClosureRequestTypes.Finding,
        subjectId: f.id,
        subjectTitle: f.title,
        finding: seed.details,
      });
    } else if (seed.type === ClosureRequestTypes.Scope) {
      const src = scopePicks.shift();
      const record = src && findStaticScopeById(src.id);
      if (!src || !record) continue;
      requests.push({
        ...requestFields(seed),
        type: ClosureRequestTypes.Scope,
        subjectId: src.id,
        subjectTitle: src.name,
        findingId: '',
        findingTitle: '',
        severity: SCOPE_RISK_SEVERITY[record.riskRating ?? ''] ?? FindingSeverities.Medium,
        company: src.org.companyName,
        division: src.org.divisionName,
        subDivision: src.subDivisionName ?? '',
        scopeLevel: src.scopeLevel,
        parentScopeName: src.parentScopeName,
        scope: seed.details,
      });
    } else {
      const p = plansById.get(seed.planId);
      const f = p?.findingId ? findingsById.get(p.findingId) : undefined;
      if (!p || !f) continue;
      requests.push({
        ...requestFields(seed), ...orgFields(f),
        type: ClosureRequestTypes.Followup,
        subjectId: p.id,
        subjectTitle: p.title,
        severity: p.severity,
        followup: {
          ...seed.details,
          planStatus: p.status,
          newStatus: FOLLOWUP_CLOSURE_RESULT_STATUS[seed.details.outcome],
          plannedEndDate: p.endDate,
        },
      });
    }
  }
  return requests;
}
