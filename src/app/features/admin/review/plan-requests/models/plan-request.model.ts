import type { AuditPlan } from '@/app/features/audits/audit-plan/audit-plan/models/audit-plan-data.model';
import type { AuditPlanStatus } from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan.constants';
import type { PlanRequestStatuses } from '../constants/plan-requests.constants';

export type PlanRequestStatus = typeof PlanRequestStatuses[keyof typeof PlanRequestStatuses];

/** One row of the Plan Requests queue — derived from an AuditPlan in the shared plan store. */
export interface PlanRequest {
  id: string;
  name: string;
  company: string;
  division: string;
  /** Sub-division names covered by the plan (empty for a division-level plan). */
  subDivisions: string[];
  isDivisionLevel: boolean;
  year: number;
  /** The plan's own lifecycle status (Draft, Planned, In Progress, …). */
  planStatus: AuditPlanStatus;
  /** Queue status: pending review, approved or rejected. */
  status: PlanRequestStatus;
  scopeCount: number;
  createdBy: string;
  createdOn: Date | null;
  startDate: Date | null;
  endDate: Date | null;
  /** Approver notes from the last decision, if any. */
  notes: string;
  /** The source plan — passed to the view / review drawer. */
  plan: AuditPlan;
}
