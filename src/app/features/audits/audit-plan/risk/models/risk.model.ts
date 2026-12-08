/* ── Shared Risk types — import from here in ALL risk components ── */

import {
  RiskClosureReasons,
  RiskControlEffectiveness,
  RiskResidualLevels,
  RiskStatuses,
  RiskTypes,
  RISK_EFFECTIVENESS_ADJUSTMENT,
  RISK_LEVEL_THRESHOLDS,
  RISK_MIN_RESIDUAL_SCORE,
} from '../constants/risk.constants';

export type RiskType = typeof RiskTypes[keyof typeof RiskTypes];

export type ControlEffectiveness = typeof RiskControlEffectiveness[keyof typeof RiskControlEffectiveness];
export type RiskStatus = typeof RiskStatuses[keyof typeof RiskStatuses];
export type ResidualLevel = typeof RiskResidualLevels[keyof typeof RiskResidualLevels];
export type RiskClosureReason = typeof RiskClosureReasons[keyof typeof RiskClosureReasons];

/** Snapshot of a risk's scoring at a point in time. */
export interface RiskAssessmentSnapshot {
  impact: number;
  likelihood: number;
  controlEffectiveness: ControlEffectiveness;
  inherentScore: number;
  residualScore: number;
  residualLevel: ResidualLevel;
}

/** Closure details captured by the Close Risk dialog. */
export interface RiskClosure {
  reason: RiskClosureReason;
  closureDate: Date;
  closedBy: string;
  remarks: string;
  evidence: RiskFile[];
  /** Status the risk had before it was closed. */
  previousStatus: RiskStatus;
  /** Scoring of the risk just before closure. */
  assessmentBefore: RiskAssessmentSnapshot;
  /**
   * Final scoring at closure, from the control effectiveness (and impact /
   * likelihood) recorded on the Close Risk page. Drives the division and
   * sub-division risk rating.
   */
  assessmentAfter: RiskAssessmentSnapshot;
}

/** Aggregated rating of a division or subdivision, derived from its risks. */
export interface RiskAreaRating {
  /** Worst residual level among contributing risks; null when none contribute. */
  level: ResidualLevel | null;
  /** Highest residual score among contributing risks (0 when none). */
  maxScore: number;
  /** Mean residual score of contributing risks, 1 decimal (0 when none). */
  averageScore: number;
  /** Number of contributing risks per residual level. */
  counts: Record<ResidualLevel, number>;
  /** Number of risks that contribute to the rating. */
  riskCount: number;
}

export interface DivisionRiskRating extends RiskAreaRating {
  division: string;
  subDivisions: (RiskAreaRating & { subDivision: string })[];
}

export interface RiskFile {
  name: string;
  size: number;
  url?: string;
  file?: File;
}

export interface Risk {
  id: string;
  riskType: RiskType;
  title: string;
  description: string;
  company: string;
  division: string;
  subDivision: string;
  /** Id of the linked audit plan (AuditPlan.id). Optional so older/seed risks without one still type-check. */
  auditPlan?: string;
  impact: number;
  likelihood: number;
  inherentScore: number;
  keyControls?: string;
  controlEffectiveness: ControlEffectiveness;
  residualScore: number;
  residualLevel: ResidualLevel;
  owner: string;
  dateIdentified: Date;
  lastUpdated: Date;
  status: RiskStatus;
  linkedScopes: string[];
  linkedFindings: string[];
  linkedObservations: string[];
  supportingFiles: RiskFile[];
  /** Set when the risk is closed through the Close Risk dialog. */
  closure?: RiskClosure;
}

/* ── Shared calculation helpers ── */

export function calcInherent(impact: number, likelihood: number): number {
  return impact * likelihood;
}

export function calcResidualScore(inherent: number, ce: ControlEffectiveness): number {
  return Math.max(RISK_MIN_RESIDUAL_SCORE, inherent - RISK_EFFECTIVENESS_ADJUSTMENT[ce]);
}

export function calcResidualLevel(score: number): ResidualLevel {
  if (score <= RISK_LEVEL_THRESHOLDS.LowMax)    return RiskResidualLevels.Low;
  if (score <= RISK_LEVEL_THRESHOLDS.MediumMax) return RiskResidualLevels.Medium;
  return RiskResidualLevels.High;
}

/** Builds a full scoring snapshot from impact, likelihood and control effectiveness. */
export function buildAssessment(
  impact: number, likelihood: number, controlEffectiveness: ControlEffectiveness,
): RiskAssessmentSnapshot {
  const inherentScore = calcInherent(impact, likelihood);
  const residualScore = calcResidualScore(inherentScore, controlEffectiveness);
  return {
    impact, likelihood, controlEffectiveness,
    inherentScore, residualScore,
    residualLevel: calcResidualLevel(residualScore),
  };
}

/** Current scoring of a risk as a snapshot. */
export function riskAssessment(r: Risk): RiskAssessmentSnapshot {
  return {
    impact: r.impact,
    likelihood: r.likelihood,
    controlEffectiveness: r.controlEffectiveness,
    inherentScore: r.inherentScore,
    residualScore: r.residualScore,
    residualLevel: r.residualLevel,
  };
}

/**
 * The residual exposure a risk contributes to its division / subdivision rating,
 * or null when it does not contribute:
 *  - deactivated risks never contribute;
 *  - closed risks contribute the final assessment recorded on the Close Risk page;
 *  - open / monitored risks contribute their current residual.
 */
export function ratingExposure(r: Risk): { score: number; level: ResidualLevel } | null {
  if (r.status === RiskStatuses.Deactivated) return null;
  if (r.status === RiskStatuses.Closed && r.closure) {
    const a = r.closure.assessmentAfter;
    return { score: a.residualScore, level: a.residualLevel };
  }
  return { score: r.residualScore, level: r.residualLevel };
}

/** The risk as it is after `closure` is applied: closed, carrying the final assessment. */
export function applyClosure(r: Risk, closure: RiskClosure): Risk {
  return { ...r, ...closure.assessmentAfter, status: RiskStatuses.Closed, closure, lastUpdated: new Date() };
}

const LEVEL_RANK: Record<ResidualLevel, number> = {
  [RiskResidualLevels.Low]: 1,
  [RiskResidualLevels.Medium]: 2,
  [RiskResidualLevels.High]: 3,
};

/**
 * Aggregates a set of risks into one rating: worst-case residual level as the
 * headline, with max / average score and per-level counts alongside.
 */
export function calcAreaRating(risks: Risk[]): RiskAreaRating {
  const counts: Record<ResidualLevel, number> = {
    [RiskResidualLevels.Low]: 0,
    [RiskResidualLevels.Medium]: 0,
    [RiskResidualLevels.High]: 0,
  };
  let level: ResidualLevel | null = null;
  let maxScore = 0, total = 0, riskCount = 0;

  for (const r of risks) {
    const exp = ratingExposure(r);
    if (!exp) continue;
    riskCount++;
    total += exp.score;
    counts[exp.level]++;
    maxScore = Math.max(maxScore, exp.score);
    if (!level || LEVEL_RANK[exp.level] > LEVEL_RANK[level]) level = exp.level;
  }

  return {
    level, maxScore, counts, riskCount,
    averageScore: riskCount ? Math.round((total / riskCount) * 10) / 10 : 0,
  };
}

/** Ratings per division, each with its subdivisions' ratings. */
export function calcDivisionRatings(risks: Risk[]): DivisionRiskRating[] {
  const byDivision = new Map<string, Map<string, Risk[]>>();
  for (const r of risks) {
    const subs = byDivision.get(r.division) ?? new Map<string, Risk[]>();
    const list = subs.get(r.subDivision) ?? [];
    list.push(r);
    subs.set(r.subDivision, list);
    byDivision.set(r.division, subs);
  }

  return [...byDivision.entries()].map(([division, subs]) => ({
    division,
    ...calcAreaRating([...subs.values()].flat()),
    subDivisions: [...subs.entries()].map(([subDivision, list]) => ({
      subDivision,
      ...calcAreaRating(list),
    })),
  }));
}

/** A linked risk as the Close Audit Plan / Close Scope / Close Finding drawers show it. */
export interface ClosureLinkedRisk {
  id: string;
  title: string;
  riskType: RiskType;
  status: RiskStatus;
  /** True while the risk still blocks the closure (not closed / deactivated). */
  isOpen: boolean;
  residualLevel: ResidualLevel;
  residualScore: number;
  owner: string;
  division: string;
  subDivision: string;
}
