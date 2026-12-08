import type { AuditPlanHeader } from './audit-plan.model';
import type { COMPANIES_SEED } from '@/app/features/audits/organization/company/company-static-indi-org.data';
import type { DIVISION_INDI_ORG_COMPANIES } from '@/app/features/audits/organization/divisions/division-static-indi-org.data';
import type {
  AuditPlanApprovalAction,
  AuditPlanApprovalStatus,
  AuditPlanFormMode,
  AuditPlanStatus,
  Frequency,
  InstanceStatus,
  RiskRating,
} from '../constants/audit-plan.constants';

/* ── Model ─────────────────────────────────────────────────────────────────
   A "plan" (one row in the list) is a company + division's whole audit plan
   for a year — it contains many sub-divisions, each with many audit scopes.
   This mirrors the real calendar system (models/audit-plan.ts /
   audit-plan.store.ts): Sub-Division -> AuditScope[] -> ScopeJob[] / months.
   Value sets live in ../constants; re-exported so existing importers keep working.
   ────────────────────────────────────────────────────────────────────────── */

export type { AuditPlanStatus, Frequency, InstanceStatus, RiskRating } from '../constants/audit-plan.constants';

export interface ScopeJob {
  /** short id, e.g. 'j1' — the displayed ref is `${scope.code}-${id.toUpperCase()}` */
  id: string;
  name: string;
  auditor?: string;
  hrs: number;
  status: InstanceStatus;
}

export interface AuditScope {
  id: string;
  code: string;
  name: string;
  freq: Frequency;
  auditor: string;
  risk: RiskRating;
  rfi: number;
  findings: number;
  /** one entry per calendar month (index 0 = Jan), null = not scheduled that month */
  months: (InstanceStatus | null)[];
  jobs: ScopeJob[];
}

export interface SubDivision {
  id: string;
  name: string;
  /** True when this entry is a whole division (its division is flagged `hasSubDivision: false`), not a sub-division. */
  isDivisionLevel?: boolean;
  scopes: AuditScope[];
}

export interface AuditPlan {
  id: string;
  /** Plan name — set in the sample data below, or user-entered via the create/edit drawer. */
  planName: string;
  organizationName: string;
  divisionName: string;
  status: AuditPlanStatus;
  startDate?: Date;
  endDate?: Date;
  description?: string;
  subDivisions: SubDivision[];
  /** Drives the Activate/Deactivate action — omitted means active. */
  isActive?: boolean;
  /** Set when the plan was closed from the Close Audit Plan drawer. */
  closure?: AuditPlanClosureRecord;
  /** Auditor id — lead auditor (from the Add/Edit Audit Plan drawer). */
  leadAuditorId?: string;
  /** Auditor id — audit report preparer. */
  reportPreparerId?: string;
  /** Reviewer id — level 1 audit report reviewer. */
  reportReviewerL1Id?: string;
  /** Reviewer id — level 2 audit report reviewer. */
  reportReviewerL2Id?: string;
  /** Name of the user who created the plan (from the Add Audit Plan drawer). */
  createdBy?: string;
  /** When the plan was created (from the Add Audit Plan drawer). */
  createdOn?: Date;
  /** Reviewer decision from Admin › Review › Plan Requests. Omitted until a plan is reviewed. */
  approval?: AuditPlanApprovalRecord;
}

/** Outcome of reviewing a plan in the Plan Requests queue. */
export interface AuditPlanApprovalRecord {
  status: AuditPlanApprovalStatus;
  /** Approver notes — required when rejecting. */
  notes?: string;
  reviewedOn?: Date;
}

/**
 * Drawer data for opening the Add/Edit Audit Plan form (AuditPlanFormComponent)
 * in review mode — same form, plus a Reviewer Notes field and Approve / Reject
 * (like the Risk form's approve mode). A plain AuditPlanHeader opens create / edit.
 */
export interface AuditPlanReviewDrawerData {
  mode: AuditPlanFormMode;
  existing: AuditPlanHeader;
}

/** Drawer result in review mode — null / undefined when closed without a decision. */
export interface AuditPlanReviewResult {
  action: AuditPlanApprovalAction;
  /** Reviewer notes — required when rejecting. */
  notes: string;
  /** The plan's details as the reviewer left them (applied on approval). */
  header: AuditPlanHeader;
}

/** How and why an audit plan was closed. */
export interface AuditPlanClosureRecord {
  /** A `AuditPlanClosureTypes` value (audit-plan-closure.constants.ts). */
  closureType: string;
  remarks: string;
  closedAt: string;
  closedBy: string;
  /** Plan status before closing. */
  previousStatus: AuditPlanStatus;
  completedOn?: string;
  conclusion?: string;
  limitations?: string;
  approvedById?: string;
  approvedBy?: string;
  /** Superseded: id / name of the plan that covers this one's work. */
  supersededById?: string;
  supersededByName?: string;
  coverageNote?: string;
  evidence: { name: string; size: number }[];
}

/* ── Dashboard aggregation shapes (services/audit-plan-data.service.ts) ── */

export interface OrgBreakdown {
  org: string;
  counts: number[];
}

export interface KpiSummary {
  totalAudits: number;
  inProgressCount: number;
  completedCount: number;
  completionRatePct: number;
  overdueCount: number;
  highRiskNotStartedCount: number;
}

export interface UpcomingAuditEntry {
  name: string;
  subDivision: string;
  auditor: string;
  date: string;
  status: string;
  statusClass: string;
}

/** The level an audit was actually carried out at: a whole division (when the
 *  division has no sub-divisions) or one sub-division of a division. */
export interface AuditUnit {
  division: string;
  /** null when the audit was done on the division itself. */
  subDivision: string | null;
}

/* ── Mock seed shapes (com/audit-plan-data.ts) ──────────────────────── */

/** [scope id in audit-scope-static-data.ts, scope name, frequency, auditor, risk] — top-level scopes only; sub-scopes share their parent's plan. */
export type PlanScopeSeed = [string, string, Frequency, string, RiskRating];

export type SeedScope = {
  /** Scope id in the audit-scope seed — set when the scope has generated scope jobs. */
  id?: string;
  scopeName?: string;
  auditFrequency?: string;
  riskRating?: string;
};

export type SeedSubDivision = {
  subDivisionCode?: string;
  subDivisionName?: string;
  scopes?: SeedScope[];
};

export type SeedCompany = (typeof COMPANIES_SEED)[number];
export type SeedDivision = (typeof DIVISION_INDI_ORG_COMPANIES)[number]['divisions'][number];

/** One plan-worthy (company, division, sub-division) triple — the unit a generated internal-audit plan is built from. One sub-division per plan mirrors how most of the audit-firm mock rows above (AP-002…AP-012) are single-sub-division plans too. */
export interface PlanEntry {
  company: SeedCompany;
  division: SeedDivision;
  subDivision: SeedSubDivision;
  /** True for a division flagged `hasSubDivision: false` — the plan is built on the division itself (see divisionLevelSeed()). */
  isDivisionLevel?: boolean;
}
