// Builds the Follow-up Requests review queue from FOLLOWUP_REQUEST_SEEDS
// (../follow-up-request-static-data.ts) and applies approved requests to the
// follow-up register.
//
// Replace with the API, e.g.:
//   this.followupRequestService.getAll().subscribe(list => this.requests.set(list));

import type { RichAuditFinding } from '@/app/features/audits/audit-execution/findings/models/audit-finding.model';
import { MOCK_FINDINGS, MOCK_PLANS, type AuditFollowupPlan } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import { PlanStatuses } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { FOLLOWUP_REQUEST_FIELD_LABELS, FollowupRequestTypes } from '../constants/follow-up-requests.constants';
import type { FollowupRequest, FollowupRequestDetails, FollowupRequestSeedBase } from '../models/follow-up-request.model';
import { FOLLOWUP_REQUEST_SEEDS } from '../follow-up-request-static-data';

/** Labels of the fields in `changes` that differ from the follow-up's current values. */
function changedFieldLabels(plan: AuditFollowupPlan, changes: Partial<FollowupRequestDetails>): string[] {
  const same = (a: unknown, b: unknown) =>
    a instanceof Date && b instanceof Date ? a.toDateString() === b.toDateString() : a === b;
  const current: FollowupRequestDetails = {
    title: plan.title, description: plan.description, severity: plan.severity,
    startDate: plan.startDate, endDate: plan.endDate, owner: plan.owner,
  };
  return (Object.keys(changes) as (keyof FollowupRequestDetails)[])
    .filter(key => key === 'owner'
      ? changes.owner?.id !== current.owner?.id
      : !same(changes[key], current[key]))
    .map(key => FOLLOWUP_REQUEST_FIELD_LABELS[key]);
}

function orgFields(f: RichAuditFinding) {
  return {
    findingId: f.id,
    findingTitle: f.title,
    company: f.company ?? '',
    division: f.division ?? '',
    subDivision: f.subDivision ?? '',
  };
}

function requestFields(s: FollowupRequestSeedBase) {
  return {
    id: s.id,
    justification: s.justification,
    submittedBy: s.submittedBy,
    submittedAt: s.submittedAt,
    status: s.status,
    review: s.review,
  };
}

/** Builds the follow-up request queue from FOLLOWUP_REQUEST_SEEDS. */
export function buildFollowupRequests(
  findings: RichAuditFinding[] = MOCK_FINDINGS,
  plans: AuditFollowupPlan[] = MOCK_PLANS,
): FollowupRequest[] {
  const findingsById = new Map(findings.map(f => [f.id, f]));
  const plansById = new Map(plans.map(p => [p.id, p]));
  const requests: FollowupRequest[] = [];

  for (const seed of FOLLOWUP_REQUEST_SEEDS) {
    if (seed.type === FollowupRequestTypes.New) {
      const f = findingsById.get(seed.findingId);
      if (!f) continue;
      requests.push({
        ...requestFields(seed), ...orgFields(f), ...seed.details,
        type: FollowupRequestTypes.New,
        changedFields: [],
      });
    } else {
      const p = plansById.get(seed.planId);
      const f = p?.findingId ? findingsById.get(p.findingId) : undefined;
      if (!p || !f) continue;
      requests.push({
        ...requestFields(seed), ...orgFields(f),
        title: p.title, description: p.description, severity: p.severity,
        startDate: p.startDate, endDate: p.endDate, owner: p.owner,
        ...seed.changes,
        type: FollowupRequestTypes.Update,
        planId: p.id,
        changedFields: changedFieldLabels(p, seed.changes),
      });
    }
  }
  return requests;
}

/** Next free follow-up id for the current year ("AP-2026-021"). */
function nextPlanId(plans: AuditFollowupPlan[], year = new Date().getFullYear()): string {
  const prefix = `AP-${year}-`;
  const max = plans
    .filter(p => p.id.startsWith(prefix))
    .reduce((m, p) => Math.max(m, parseInt(p.id.slice(prefix.length), 10) || 0), 0);
  return `${prefix}${String(max + 1).padStart(3, '0')}`;
}

/**
 * Applies an approved request to the follow-up register, so the Follow-up page
 * shows it: a new request adds a follow-up (Draft until its start date, then
 * In Progress); an update overwrites the follow-up's fields. Returns the id of
 * the follow-up it created or changed.
 * Replace with the API call that approves the request.
 */
export function applyApprovedFollowupRequest(
  request: FollowupRequest,
  plans: AuditFollowupPlan[] = MOCK_PLANS,
): string | undefined {
  const details = {
    title: request.title,
    description: request.description,
    severity: request.severity,
    startDate: request.startDate,
    endDate: request.endDate,
    owner: request.owner,
  };

  if (request.type === FollowupRequestTypes.Update) {
    const plan = plans.find(p => p.id === request.planId);
    if (plan) Object.assign(plan, details);
    return plan?.id;
  }

  const id = nextPlanId(plans);
  plans.push({
    ...details,
    id,
    department: request.subDivision,
    findingId: request.findingId,
    status: request.startDate.getTime() > Date.now() ? PlanStatuses.Draft : PlanStatuses.InProgress,
  });
  return id;
}
