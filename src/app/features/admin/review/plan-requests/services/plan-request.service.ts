// Builds the Plan Requests queue (list/plan-requests-list.component.ts) directly
// from the real AuditPlan records in AuditPlanListStore — the same signal the
// Audit Plan list page reads and writes — instead of a separate hand-authored
// array. Every plan is listed. A plan's queue status is its recorded review
// decision (`plan.approval.status`); a plan that was never reviewed is pending
// while it is still a Draft and counts as approved once it has moved past Draft.
// Approving / rejecting goes through AuditPlanListStore.review(), so the
// decision is visible on the Audit Plan list too, not just in this queue.
//
// Replace with the API, e.g.:
//   this.planRequestService.getAll().subscribe(list => this.requests.set(list));

import type { AuditPlan } from '@/app/features/audits/audit-plan/audit-plan/models/audit-plan-data.model';
import { AuditPlanStatuses } from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan.constants';
import { planTitle, planYear } from '@/app/features/audits/audit-plan/audit-plan/services/audit-plan-data.service';
import type { PlanRequest, PlanRequestStatus } from '../models/plan-request.model';
import { PLAN_REQUEST_EMPTY_VALUE, PlanRequestStatuses } from '../constants/plan-requests.constants';

/** Queue status of a plan — see the header note. */
export function planRequestStatus(plan: AuditPlan): PlanRequestStatus {
  if (plan.approval) return plan.approval.status;
  return plan.status === AuditPlanStatuses.Draft ? PlanRequestStatuses.PendingReview : PlanRequestStatuses.Approved;
}

export function toPlanRequest(plan: AuditPlan): PlanRequest {
  const isDivisionLevel = plan.subDivisions.length > 0 && plan.subDivisions.every(d => d.isDivisionLevel);
  return {
    id: plan.id,
    name: planTitle(plan),
    company: plan.organizationName,
    division: plan.divisionName,
    subDivisions: plan.subDivisions.filter(d => !d.isDivisionLevel).map(d => d.name),
    isDivisionLevel,
    year: planYear(plan),
    planStatus: plan.status,
    status: planRequestStatus(plan),
    scopeCount: plan.subDivisions.reduce((n, d) => n + d.scopes.length, 0),
    createdBy: plan.createdBy || PLAN_REQUEST_EMPTY_VALUE,
    createdOn: plan.createdOn ? new Date(plan.createdOn) : null,
    startDate: plan.startDate ? new Date(plan.startDate) : null,
    endDate: plan.endDate ? new Date(plan.endDate) : null,
    notes: plan.approval?.notes ?? '',
    plan,
  };
}

/** Every plan in the store, as queue rows. */
export function derivePlanRequests(plans: readonly AuditPlan[]): PlanRequest[] {
  return plans.map(toPlanRequest);
}
