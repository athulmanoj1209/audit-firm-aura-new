import { Injectable, signal } from '@angular/core';
import { MOCK_PLANS } from '../com/audit-plan-data';
import { AuditPlan } from '../models/audit-plan-data.model';
import { AuditPlanHeader } from '../models/audit-plan.model';
import { planDivisionSource, planSubDivisionSource } from '../manage/audit-plan.component';
import {
  AUDIT_PLAN_ID_PAD_LENGTH,
  AUDIT_PLAN_ID_PREFIX,
  AuditPlanApprovalActions,
  AuditPlanApprovalStatuses,
  AuditPlanStatuses,
  type AuditPlanApprovalAction,
} from '../constants/audit-plan.constants';

/**
 * App-wide source of the Audit Plan list's rows.
 *
 * The plan list page used to keep its rows in a component-local signal, so
 * plans created / edited / (de)activated there were invisible to every other
 * page. Both the list and the Audit Plan page (its plan dropdown + data) now
 * read and write this one signal, so the Audit Plan page always shows exactly
 * what the list shows.
 *
 * Seeded from MOCK_PLANS; swap the seed for an API load when the backend is ready.
 */
@Injectable({ providedIn: 'root' })
export class AuditPlanListStore {
  readonly plans = signal<AuditPlan[]>(MOCK_PLANS);

  getById(id: string | null | undefined): AuditPlan | undefined {
    return id ? this.plans().find(p => p.id === id) : undefined;
  }

  /**
   * Create a new Draft plan from the Add Audit Plan drawer result and put it at
   * the top of the list. Shared by the plan list page and the plan selector so
   * both create plans the same way. Returns the new plan.
   */
  createFromHeader(header: AuditPlanHeader): AuditPlan {
    const plan: AuditPlan = {
      ...this.fromHeader(header),
      id: this.nextPlanId(),
      status: AuditPlanStatuses.Draft,
      subDivisions: [],
      createdBy: header.createdBy,
      createdOn: header.createdOn,
    };
    this.plans.update(list => [plan, ...list]);
    return plan;
  }

  /**
   * List row → Add/Edit Audit Plan form data. The form works off company id /
   * division code / sub-division codes, so names are looked up in the same
   * CLIENT_MODE / client-key aware sources the form uses.
   */
  toHeader(p: AuditPlan): AuditPlanHeader {
    const company  = planDivisionSource().find(c => c.companyName === p.organizationName);
    const division = company?.divisions.find(d => d.divisionName === p.divisionName);
    const subDivisionSource = planSubDivisionSource()
      .find(c => c.id === company?.id)?.divisions
      .find(d => d.divisionCode === division?.divisionCode)?.subDivisions ?? [];
    const subDivisionCodes = p.subDivisions
      .filter(d => !d.isDivisionLevel)
      .map(d => subDivisionSource.find(s => s.subDivisionName === d.name)?.subDivisionCode)
      .filter((code): code is string => !!code);
    return {
      id:                 p.id,
      companyId:          company?.id ?? '',
      divisionCode:       division?.divisionCode ?? '',
      subDivisionCodes,
      planName:           p.planName,
      periodFrom:         p.startDate!,
      periodTo:           p.endDate!,
      leadAuditorId:      p.leadAuditorId,
      reportPreparerId:   p.reportPreparerId,
      reportReviewerL1Id: p.reportReviewerL1Id,
      reportReviewerL2Id: p.reportReviewerL2Id,
      // Carried into the form so an edit keeps the original creator/date.
      createdBy:          p.createdBy,
      createdOn:          p.createdOn,
    };
  }

  /** Drawer result → list row header fields (names resolved back from the org roster). */
  fromHeader(h: AuditPlanHeader): Pick<
    AuditPlan,
    | 'planName' | 'organizationName' | 'divisionName' | 'startDate' | 'endDate'
    | 'leadAuditorId' | 'reportPreparerId' | 'reportReviewerL1Id' | 'reportReviewerL2Id'
  > {
    const company  = planDivisionSource().find(c => c.id === h.companyId);
    const division = company?.divisions.find(d => d.divisionCode === h.divisionCode);
    return {
      planName:           h.planName,
      organizationName:   company?.companyName ?? '',
      divisionName:       division?.divisionName ?? '',
      startDate:          h.periodFrom,
      endDate:            h.periodTo,
      leadAuditorId:      h.leadAuditorId,
      reportPreparerId:   h.reportPreparerId,
      reportReviewerL1Id: h.reportReviewerL1Id,
      reportReviewerL2Id: h.reportReviewerL2Id,
    };
  }

  /**
   * Records a Plan Requests review decision on the shared plan record, so the
   * Audit Plan list sees it too. On approval the reviewer's edits to the plan
   * details (from the review form) are saved and a Draft plan moves to
   * Planned; rejecting keeps the plan as submitted.
   * TODO: replace with the approve / reject API call for audit plans.
   */
  review(planId: string, action: AuditPlanApprovalAction, notes: string, header?: AuditPlanHeader): void {
    const approved = action === AuditPlanApprovalActions.Approve;
    this.plans.update(list => list.map(p => {
      if (p.id !== planId) return p;
      return {
        ...p,
        ...(approved && header ? this.fromHeader(header) : {}),
        status: approved && p.status === AuditPlanStatuses.Draft ? AuditPlanStatuses.Planned : p.status,
        approval: {
          status: approved ? AuditPlanApprovalStatuses.Approved : AuditPlanApprovalStatuses.Rejected,
          notes,
          reviewedOn: new Date(),
        },
      };
    }));
  }

  private nextPlanId(): string {
    const max = this.plans().reduce((m, p) => {
      const n = p.id.startsWith(AUDIT_PLAN_ID_PREFIX) ? Number(p.id.slice(AUDIT_PLAN_ID_PREFIX.length)) : Number(p.id);
      return Number.isFinite(n) ? Math.max(m, n) : m;
    }, 0);
    return `${AUDIT_PLAN_ID_PREFIX}${String(max + 1).padStart(AUDIT_PLAN_ID_PAD_LENGTH, '0')}`;
  }
}
