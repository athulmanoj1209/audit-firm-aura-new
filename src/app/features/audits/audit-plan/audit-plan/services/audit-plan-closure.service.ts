import { Injectable, inject } from '@angular/core';
import { RightDrawerService } from '@/app/shared/components/right-drawer-host/services/right-drawer.service';
import { ToastService } from '@/app/shared/components/toast/services/toast.service';
import { SCOPE_DRAWER } from '../../scope/constants/scope.constants';
import type { AuditPlan, AuditPlanClosureRecord } from '../models/audit-plan-data.model';
import {
  AuditPlanClosureComponent,
  type AuditPlanClosureDrawerData,
  type AuditPlanClosureResult,
} from '../com/audit-plan-closure/audit-plan-closure.component';
import {
  buildAuditPlanClosureCandidates,
  type AuditPlanClosureCandidate,
} from '../com/audit-plan-closure/audit-plan-closure-candidates';
import { AuditPlanStatuses } from '../constants/audit-plan.constants';
import {
  AUDIT_PLAN_CLOSURE_DRAWER_WIDTH,
  AUDIT_PLAN_CLOSURE_TOAST,
  AUDIT_PLAN_CLOSURE_TYPE_LABELS,
  CLOSABLE_AUDIT_PLAN_STATUSES,
} from '../constants/audit-plan-closure.constants';
import { AuditPlanListStore } from './audit-plan-list.store';

/**
 * Close Audit Plan flow, shared by the Audit Plans list and the Audit Plan
 * selector page: opens the drawer, records the closure on the shared plan
 * store and shows the toast.
 */
@Injectable({ providedIn: 'root' })
export class AuditPlanClosureService {
  private readonly drawer    = inject(RightDrawerService);
  private readonly toast     = inject(ToastService);
  private readonly planStore = inject(AuditPlanListStore);

  /** True when the plan can still be closed (active, and in a closable status). */
  canClose(p: AuditPlan): boolean {
    return p.isActive !== false && CLOSABLE_AUDIT_PLAN_STATUSES.includes(p.status);
  }

  isClosed(p: AuditPlan): boolean {
    return p.status === AuditPlanStatuses.Closed;
  }

  /**
   * Opens the Close Audit Plan drawer. Pass a plan to pre-select it (row
   * action); omit it to pick one in the drawer. Resolves with the result, or
   * null when the drawer was cancelled.
   */
  async open(plan?: AuditPlan): Promise<AuditPlanClosureResult | null> {
    const result = await this.drawer.open<AuditPlanClosureResult, AuditPlanClosureDrawerData>(
      AuditPlanClosureComponent,
      {
        width: AUDIT_PLAN_CLOSURE_DRAWER_WIDTH,
        styleClass: SCOPE_DRAWER.StyleClass,
        data: {
          plans: buildAuditPlanClosureCandidates(this.planStore.plans().filter(p => this.canClose(p))),
          selectedId: plan?.id,
        },
      },
    ).afterClosed;
    if (!result) return null;

    this.apply(result);
    const name = this.planStore.getById(result.planId)?.planName ?? result.planId;
    this.toast.success(
      AUDIT_PLAN_CLOSURE_TOAST.detail(name, AUDIT_PLAN_CLOSURE_TYPE_LABELS[result.closureType]),
      AUDIT_PLAN_CLOSURE_TOAST.Title,
    );
    return result;
  }

  /**
   * Drawer candidates for reviewing a closure request on `planId`: the plan
   * itself (whatever its status) plus the other closable plans in its
   * Company → Division (the "Superseded By" options). Null when the plan is gone.
   */
  reviewCandidates(planId: string): AuditPlanClosureCandidate[] | null {
    const target = this.planStore.getById(planId);
    if (!target) return null;
    const others = this.planStore.plans().filter(p =>
      p.id !== target.id && this.canClose(p)
      && p.organizationName === target.organizationName && p.divisionName === target.divisionName);
    return buildAuditPlanClosureCandidates([target, ...others]);
  }

  /** Marks the plan Closed and stores how it was closed (the previous status is recorded here). */
  closePlan(planId: string, closure: Omit<AuditPlanClosureRecord, 'previousStatus'>): void {
    this.planStore.plans.update(list => list.map(x => (x.id !== planId ? x : {
      ...x,
      status: AuditPlanStatuses.Closed,
      closure: { ...closure, previousStatus: x.status },
    })));
  }

  private apply(result: AuditPlanClosureResult): void {
    this.closePlan(result.planId, {
      closureType:      result.closureType,
      remarks:          result.remarks,
      closedAt:         result.closedAt.toISOString(),
      closedBy:         result.closedBy,
      completedOn:      result.completedOn?.toISOString(),
      conclusion:       result.conclusion,
      limitations:      result.limitations,
      approvedById:     result.approvedById,
      approvedBy:       result.approvedBy,
      supersededById:   result.supersededById,
      supersededByName: result.supersededByName,
      coverageNote:     result.coverageNote,
      evidence:         result.evidence.map(f => ({ name: f.name, size: f.size })),
    });
  }
}
