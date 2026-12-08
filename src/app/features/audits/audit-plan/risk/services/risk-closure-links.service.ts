// Risks of the Risk Register linked to something being closed (an audit plan,
// a scope or a finding), shaped for the closure drawers. An open linked risk
// blocks the closure. Shared by the Close Audit Plan, Close Scope and Close
// Finding drawers.

import { risksStore } from '../risk-shared-data';
import {
  FINISHED_RISK_STATUSES,
  RISK_CLOSURE_DEFAULT_SEVERITY,
  RISK_CLOSURE_LEVEL_SEVERITY,
  RISK_CLOSURE_STATUS_SEVERITY,
  type RiskClosureTagSeverity,
} from '../constants/risk.constants';
import { RISK_RESIDUAL_LEVEL_LABELS, RISK_STATUS_LABELS, RISK_TYPE_LABELS } from '../constants/risk-labels.constants';
import type { ClosureLinkedRisk, ResidualLevel, Risk, RiskStatus, RiskType } from '../models/risk.model';

export function isOpenRisk(r: Pick<Risk, 'status'>): boolean {
  return !FINISHED_RISK_STATUSES.includes(r.status);
}

export function toClosureLinkedRisk(r: Risk): ClosureLinkedRisk {
  return {
    id: r.id,
    title: r.title,
    riskType: r.riskType,
    status: r.status,
    isOpen: isOpenRisk(r),
    residualLevel: r.residualLevel,
    residualScore: r.residualScore,
    owner: r.owner,
    division: r.division,
    subDivision: r.subDivision,
  };
}

/** Open first, then highest residual score first, then by id. */
export function compareClosureLinkedRisks(a: ClosureLinkedRisk, b: ClosureLinkedRisk): number {
  if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;
  return (b.residualScore - a.residualScore) || a.id.localeCompare(b.id, undefined, { numeric: true });
}

/** Risks linked to an audit plan (`Risk.auditPlan`). */
export function risksLinkedToPlan(planId: string): ClosureLinkedRisk[] {
  return risksStore().filter(r => r.auditPlan === planId).map(toClosureLinkedRisk).sort(compareClosureLinkedRisks);
}

const norm = (v: string): string => v.trim().toLowerCase();

/**
 * Risks linked to a scope / sub-scope through `Risk.linkedScopes`, which holds
 * scope ids or names. An id always matches; a name only matches a risk of the
 * same company, since scope names repeat across companies.
 */
export function risksLinkedToScope(scope: { id: string; name: string; company: string }): ClosureLinkedRisk[] {
  const id = norm(scope.id);
  const name = norm(scope.name);
  const company = norm(scope.company);
  return risksStore()
    .filter(r => (r.linkedScopes ?? []).some(link => {
      const l = norm(link);
      return l === id || (l === name && norm(r.company) === company);
    }))
    .map(toClosureLinkedRisk)
    .sort(compareClosureLinkedRisks);
}

/** Risks linked to a finding through `Risk.linkedFindings` (finding ids). */
export function risksLinkedToFinding(findingId: string): ClosureLinkedRisk[] {
  const id = norm(findingId);
  return risksStore()
    .filter(r => (r.linkedFindings ?? []).some(link => norm(link) === id))
    .map(toClosureLinkedRisk)
    .sort(compareClosureLinkedRisks);
}

// ── Display helpers ──────────────────────────────────────────────────────────

export const closureRiskStatusLabel    = (s: RiskStatus): string => RISK_STATUS_LABELS[s] ?? s;
export const closureRiskStatusSeverity = (s: RiskStatus): RiskClosureTagSeverity => RISK_CLOSURE_STATUS_SEVERITY[s] ?? RISK_CLOSURE_DEFAULT_SEVERITY;
export const closureRiskLevelLabel     = (l: ResidualLevel): string => RISK_RESIDUAL_LEVEL_LABELS[l] ?? l;
export const closureRiskLevelSeverity  = (l: ResidualLevel): RiskClosureTagSeverity => RISK_CLOSURE_LEVEL_SEVERITY[l] ?? RISK_CLOSURE_DEFAULT_SEVERITY;
export const closureRiskTypeLabel      = (t: RiskType): string => RISK_TYPE_LABELS[t] ?? t;
