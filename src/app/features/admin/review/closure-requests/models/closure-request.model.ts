import type { FindingSeverity, PlanStatus } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import type { FindingClosurePrefill } from '@/app/features/audits/audit-execution/findings/com/finding-closure/finding-closure.component';
import type { FollowupClosurePrefill } from '@/app/features/audits/follow-up/com/closure/follow-up-closure.component';
import type { ScopeLevel } from '@/app/features/audits/audit-plan/scope/constants/scope.constants';
import type { ScopeClosurePrefill } from '@/app/features/audits/audit-plan/scope/com/scope-closure/scope-closure.component';
import type { AuditPlanClosurePrefill } from '@/app/features/audits/audit-plan/audit-plan/com/audit-plan-closure/audit-plan-closure.component';
import type { CloseRiskPrefill } from '@/app/features/audits/audit-plan/risk/com/close-risk/close-risk.component';
import type {
  ClosureEvidenceFile,
  ClosureRequestStatus,
  ClosureReview,
} from '@/app/shared/components/closure-review/models/closure-review.model';

import type { ClosureRequestType, ClosureRequestTypes } from '../constants/closure-requests.constants';

/**
 * What the requester submitted from the Finding closure drawer. Same shape the
 * drawer is prefilled with in review mode (remarks live on the request).
 */
export type FindingClosureDetails = Omit<FindingClosurePrefill, 'remarks'>;

/** What the requester submitted from the Follow-up closure drawer, plus status context. */
export type FollowupClosureDetails = Omit<FollowupClosurePrefill, 'remarks'> & {
  /** Follow-up status at the time of the request. */
  planStatus: PlanStatus;
  /** Status the follow-up moves to once the closure is approved. */
  newStatus: PlanStatus;
  plannedEndDate: Date;
};

/** What the requester submitted from the Close Scope drawer, plus display names for the picked users / scopes. */
export type ScopeClosureDetails = Omit<ScopeClosurePrefill, 'remarks'> & {
  /** Name of the user who approved a cancellation. */
  approvedBy?: string;
  /** Name of the scope that supersedes this one. */
  supersededByName?: string;
};

/** What the requester submitted from the Close Audit Plan drawer, plus display names for the picked users / plans. */
export type AuditPlanClosureDetails = Omit<AuditPlanClosurePrefill, 'remarks'> & {
  /** Name of the user who approved a cancellation. */
  approvedBy?: string;
  /** Name of the audit plan that supersedes this one. */
  supersededByName?: string;
};

/** What the requester submitted from the Close Risk drawer, including the final assessment. */
export type RiskClosureDetails = Omit<CloseRiskPrefill, 'remarks'>;

export interface ClosureRequest {
  /** Request id ("CLR-001"). */
  id: string;
  type: ClosureRequestType;
  /**
   * Id of the item being closed: a finding ("FND-005"), a follow-up
   * ("AP-2026-001"), a scope ("SC-7001"), an audit plan ("AP-001") or a risk ("RSK-001").
   */
  subjectId: string;
  subjectTitle: string;
  /** The finding itself (finding closures) or the finding the follow-up remediates. Empty for scope / audit plan closures. */
  findingId: string;
  findingTitle: string;
  severity: FindingSeverity;
  company: string;
  division: string;
  subDivision: string;
  remarks: string;
  evidence: ClosureEvidenceFile[];
  submittedBy: string;
  submittedAt: Date;
  status: ClosureRequestStatus;
  /** Present for type === 'finding'. */
  finding?: FindingClosureDetails;
  /** Present for type === 'follow-up'. */
  followup?: FollowupClosureDetails;
  /** Present for type === 'scope'. */
  scope?: ScopeClosureDetails;
  /** Scope closures: whether a top-level scope or a sub-scope is being closed. */
  scopeLevel?: ScopeLevel;
  /** Sub-scope closures: name of the parent scope. */
  parentScopeName?: string;
  /** Present for type === 'audit-plan'. */
  auditPlan?: AuditPlanClosureDetails;
  /** Present for type === 'risk'. */
  risk?: RiskClosureDetails;
  review?: ClosureReview;
}

/* ── Mock seeds (closure-request-static-data.ts) ───────────────────── */

export interface ClosureRequestSeedBase {
  id: string;
  remarks: string;
  evidence: ClosureEvidenceFile[];
  submittedBy: string;
  submittedAt: Date;
  status: ClosureRequestStatus;
  review?: ClosureReview;
}

export interface FindingClosureSeed extends ClosureRequestSeedBase {
  type: typeof ClosureRequestTypes.Finding;
  findingId: string;
  details: FindingClosureDetails;
}

export interface FollowupClosureSeed extends ClosureRequestSeedBase {
  type: typeof ClosureRequestTypes.Followup;
  planId: string;
  details: Omit<FollowupClosureDetails, 'planStatus' | 'newStatus' | 'plannedEndDate'>;
}

/**
 * A scope or sub-scope closure. Which scope data is loaded depends on the
 * client mode / client key, so scope seeds don't name a scope: each one is
 * given a closable scope of its `level` from whatever data is loaded (see
 * pickScopesForSeeds).
 */
export interface ScopeClosureSeed extends ClosureRequestSeedBase {
  type: typeof ClosureRequestTypes.Scope;
  level: ScopeLevel;
  details: ScopeClosureDetails;
}

/**
 * An audit plan closure. Like scope seeds, these don't name a plan: each one is
 * given a closable plan from whatever plan data is loaded (see pickAuditPlansForSeeds).
 */
export interface AuditPlanClosureSeed extends ClosureRequestSeedBase {
  type: typeof ClosureRequestTypes.AuditPlan;
  details: AuditPlanClosureDetails;
}

/**
 * A risk closure. Which risks are loaded depends on the client mode / client
 * key, so risk seeds don't name a risk: each one is given an open / monitored
 * risk from the shared risk register (see pickRisksForSeeds). Impact defaults
 * to the risk's own and "Closed By" to its owner, as in the Close Risk drawer.
 */
export interface RiskClosureSeed extends ClosureRequestSeedBase {
  type: typeof ClosureRequestTypes.Risk;
  details: Pick<RiskClosureDetails, 'reason' | 'closureDate' | 'controlEffectiveness'> & {
    /** Final likelihood; the risk's current likelihood when omitted. */
    likelihood?: number;
  };
}

/** Any closure request seed. */
export type ClosureRequestSeed =
  | FindingClosureSeed | FollowupClosureSeed | ScopeClosureSeed | AuditPlanClosureSeed | RiskClosureSeed;
