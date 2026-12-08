// Mock data for the Closure Requests review queue (list/closure-requests-list.component.ts).
//
// Each seed holds only what the requester submitted from the Finding closure,
// Follow-up closure, Close Scope or Close Audit Plan drawer. Titles, severity
// and the Company → Division → Sub-Division path are resolved from the real
// MOCK_FINDINGS / MOCK_PLANS / scope static records / audit plans, so the queue
// always matches the Findings, Follow-up, Scope and Audit Plan pages. A seed
// whose subject is missing is left out of the queue.
//
// The functions that build the queue live in services/closure-request.service.ts.

import { FindingClosureTypes } from '@/app/features/audits/audit-execution/findings/constants/finding-closure.constants';
import {
  FollowupClosureOutcomes,
  FollowupEffectiveness,
} from '@/app/features/audits/follow-up/constants/follow-up-closure.constants';
import { ScopeClosureTypes } from '@/app/features/audits/audit-plan/scope/constants/scope-closure.constants';
import { ScopeLevels } from '@/app/features/audits/audit-plan/scope/constants/scope.constants';
import { AuditPlanClosureTypes } from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan-closure.constants';
import {
  RiskClosureReasons,
  RiskControlEffectiveness,
} from '@/app/features/audits/audit-plan/risk/constants/risk.constants';
import {
  ClosureRequestStatuses,
  ClosureRequestTypes,
  ClosureReviewActions,
} from './constants/closure-requests.constants';
import type { ClosureRequestSeed } from './models/closure-request.model';

const D = (iso: string) => new Date(iso);

export const CLOSURE_REQUEST_SEEDS: ClosureRequestSeed[] = [
  /* ── Finding closures ─────────────────────────────────────────────── */
  {
    id: 'CLR-001', type: ClosureRequestTypes.Finding, findingId: 'FND-005',
    details: { closureType: FindingClosureTypes.Remediated, verificationMethod: 'sample-testing', verifiedOn: D('2026-11-04') },
    remarks: 'Quarterly fixed asset register update is now a scheduled close task with a reviewer sign-off. '
      + 'Q2 and Q3 registers were re-performed against the GL with no exceptions.',
    evidence: [
      { name: 'fa-register-q3-signed.pdf', size: 412_300 },
      { name: 'gl-reconciliation-q3.xlsx', size: 96_800 },
    ],
    submittedBy: 'Aisha Rahman', submittedAt: D('2026-11-12T09:20:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-002', type: ClosureRequestTypes.Finding, findingId: 'FND-015',
    details: { closureType: FindingClosureTypes.Remediated, verificationMethod: 'inspection', verifiedOn: D('2026-11-09') },
    remarks: 'Tax-status check added to the supplier onboarding checklist and enforced in the vendor portal. '
      + '25 suppliers onboarded since the change were inspected; all had a validated TRN.',
    evidence: [{ name: 'onboarding-checklist-v3.docx', size: 58_400 }],
    submittedBy: 'James Okafor', submittedAt: D('2026-11-14T13:05:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-003', type: ClosureRequestTypes.Finding, findingId: 'FND-014',
    // riskAcceptedById is a UserService id ('u2' = Michael Chen).
    details: { closureType: FindingClosureTypes.RiskAccepted, riskAcceptedById: 'u2', riskReviewDate: D('2027-05-31') },
    remarks: 'Extending visitor log retention needs a new access-control system that is budgeted for 2027. '
      + 'Operations accepts the residual risk until then; weekly log exports are archived manually.',
    evidence: [{ name: 'risk-acceptance-memo.pdf', size: 133_900 }],
    submittedBy: 'Marcus Johnson', submittedAt: D('2026-11-15T10:42:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-004', type: ClosureRequestTypes.Finding, findingId: 'FND-008',
    details: { closureType: FindingClosureTypes.NotApplicable },
    remarks: 'The legacy contract management system was decommissioned on 30 Sep 2026. '
      + 'Contracts now live in the ERP module, which is covered by the new access review.',
    evidence: [],
    submittedBy: 'Omar Al Hashimi', submittedAt: D('2026-10-28T08:15:00'),
    status: ClosureRequestStatuses.Approved,
    review: {
      action: ClosureReviewActions.Approve, reviewedBy: 'Sarah Mitchell', reviewedAt: D('2026-10-30T11:00:00'),
      comments: 'Confirmed decommissioning with IT. Approved.', changedFields: [],
    },
  },
  {
    id: 'CLR-005', type: ClosureRequestTypes.Finding, findingId: 'FND-013',
    details: { closureType: FindingClosureTypes.Superseded, supersededById: 'FND-009' },
    remarks: 'Overtime approval timing is covered by the payroll change review finding.',
    evidence: [],
    submittedBy: 'Fatima Al Zaabi', submittedAt: D('2026-10-20T14:30:00'),
    status: ClosureRequestStatuses.Rejected,
    review: {
      action: ClosureReviewActions.Reject, reviewedBy: 'Sarah Mitchell', reviewedAt: D('2026-10-22T09:10:00'),
      comments: 'FND-009 covers master-data changes, not overtime approval timing. Keep this finding open and track it separately.',
      changedFields: [],
    },
  },

  /* ── Follow-up closures ───────────────────────────────────────────── */
  {
    id: 'CLR-006', type: ClosureRequestTypes.Followup, planId: 'AP-2026-001',
    details: { outcome: FollowupClosureOutcomes.Remediated, actualEndDate: D('2026-11-06'), effectiveness: FollowupEffectiveness.Effective },
    remarks: 'Role matrix updated so AP users cannot both create vendors and approve payments. '
      + 'Access re-certified by the Finance Director; a 30-day sample showed no conflicting postings.',
    evidence: [
      { name: 'ap-role-matrix-v2.xlsx', size: 74_100 },
      { name: 'access-recertification.pdf', size: 288_500 },
      { name: 'sod-sample-test.xlsx', size: 51_200 },
    ],
    submittedBy: 'Sarah Mitchell', submittedAt: D('2026-11-13T16:10:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-007', type: ClosureRequestTypes.Followup, planId: 'AP-2026-006',
    details: {
      outcome: FollowupClosureOutcomes.Exceptions, actualEndDate: D('2026-11-10'),
      effectiveness: FollowupEffectiveness.Partial, carriedForwardToId: 'AP-2026-009',
    },
    remarks: 'Variance investigation SLA and escalation are live. Root-cause coding for historic variances '
      + 'is incomplete and moves to the goods receipt remediation follow-up.',
    evidence: [{ name: 'variance-sla-procedure.pdf', size: 167_000 }],
    submittedBy: 'Marcus Johnson', submittedAt: D('2026-11-16T11:25:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-008', type: ClosureRequestTypes.Followup, planId: 'AP-2026-008',
    details: { outcome: FollowupClosureOutcomes.Cancelled, cancellationReason: 'management-decision' },
    remarks: 'The risk management framework is being replaced group-wide in 2027. '
      + 'Management decided not to remediate the current framework.',
    evidence: [],
    submittedBy: 'Sarah Mitchell', submittedAt: D('2026-11-17T09:00:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-009', type: ClosureRequestTypes.Followup, planId: 'AP-2026-013',
    details: { outcome: FollowupClosureOutcomes.Superseded, supersededById: 'AP-2026-014' },
    remarks: 'Password hardening is folded into the Q3 ERP access review, which covers the same accounts.',
    evidence: [],
    submittedBy: 'Priya Nair', submittedAt: D('2026-11-17T15:45:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-010', type: ClosureRequestTypes.Followup, planId: 'AP-2026-010',
    details: { outcome: FollowupClosureOutcomes.Remediated, actualEndDate: D('2026-05-20'), effectiveness: FollowupEffectiveness.Highly },
    remarks: 'All bank accounts reconciled within 10 working days for three consecutive months.',
    evidence: [{ name: 'bank-recs-mar-may.zip', size: 2_340_000 }],
    submittedBy: 'Carlos Mendez', submittedAt: D('2026-05-22T10:00:00'),
    status: ClosureRequestStatuses.Approved,
    review: {
      action: ClosureReviewActions.Approve, reviewedBy: 'Athul Manoj', reviewedAt: D('2026-05-25T12:30:00'),
      comments: 'Evidence reviewed; reconciliations are timely and signed off.',
      changedFields: ['Remediation Effectiveness'],
    },
  },

  /* ── Scope closures ───────────────────────────────────────────────── */
  {
    id: 'CLR-011', type: ClosureRequestTypes.Scope, level: ScopeLevels.Scope,
    details: { closureType: ScopeClosureTypes.Completed, completedOn: D('2026-10-28'), conclusion: 'satisfactory' },
    remarks: 'All planned tasks were performed and reviewed. Sample testing found no exceptions; '
      + 'the final report has been issued to management.',
    evidence: [
      { name: 'scope-testing-workpaper.xlsx', size: 184_600 },
      { name: 'final-audit-report.pdf', size: 522_900 },
    ],
    submittedBy: 'Bob Thompson', submittedAt: D('2026-11-15T12:20:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-012', type: ClosureRequestTypes.Scope, level: ScopeLevels.Scope,
    details: {
      closureType: ScopeClosureTypes.PartiallyCompleted, completedOn: D('2026-10-30'), conclusion: 'needs-improvement',
      limitations: 'System logs for the first month of the period were not retained, '
        + 'so testing covered the remaining months only.',
    },
    remarks: 'Fieldwork completed for the period with retained records. Two control gaps were found and '
      + 'raised as findings. Coverage limited as noted.',
    evidence: [{ name: 'scope-closure-report.pdf', size: 408_100 }],
    submittedBy: 'Emma Wilson', submittedAt: D('2026-11-16T08:40:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-013', type: ClosureRequestTypes.Scope, level: ScopeLevels.Scope,
    // approvedById is a UserService id ('u2' = Michael Chen).
    details: { closureType: ScopeClosureTypes.Cancelled, approvedById: 'u2', approvedBy: 'Michael Chen' },
    remarks: 'The process under review is being redesigned next year. '
      + 'The audit committee agreed to withdraw this scope and reassess after go-live.',
    evidence: [{ name: 'audit-committee-minutes-oct.pdf', size: 236_400 }],
    submittedBy: 'Karim Aziz', submittedAt: D('2026-11-18T10:05:00'),
    status: ClosureRequestStatuses.PendingReview,
  },

  /* ── Sub-scope closures ───────────────────────────────────────────── */
  {
    id: 'CLR-017', type: ClosureRequestTypes.Scope, level: ScopeLevels.SubScope,
    details: { closureType: ScopeClosureTypes.Completed, completedOn: D('2026-11-05'), conclusion: 'satisfactory' },
    remarks: 'All sub-scope tasks were completed and reviewed. Walkthrough and sample testing found no exceptions; '
      + 'results are rolled into the parent scope report.',
    evidence: [{ name: 'sub-scope-testing-workpaper.xlsx', size: 142_300 }],
    submittedBy: 'Emma Wilson', submittedAt: D('2026-11-17T13:50:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-018', type: ClosureRequestTypes.Scope, level: ScopeLevels.SubScope,
    details: {
      closureType: ScopeClosureTypes.PartiallyCompleted, completedOn: D('2026-11-11'), conclusion: 'needs-improvement',
      limitations: 'Supporting documents for one branch were not provided in time, so that branch was excluded from testing.',
    },
    remarks: 'Testing completed for the remaining branches. One control gap was raised as a finding; '
      + 'the excluded branch is noted as a limitation.',
    evidence: [{ name: 'sub-scope-closure-note.pdf', size: 187_600 }],
    submittedBy: 'Bob Thompson', submittedAt: D('2026-11-18T16:20:00'),
    status: ClosureRequestStatuses.PendingReview,
  },

  /* ── Audit plan closures ──────────────────────────────────────────── */
  {
    id: 'CLR-014', type: ClosureRequestTypes.AuditPlan,
    details: { closureType: AuditPlanClosureTypes.Completed, completedOn: D('2026-11-10'), conclusion: 'satisfactory' },
    remarks: 'Every scope in the plan was executed, reviewed and closed. The annual internal audit report '
      + 'was presented to the audit committee and all agreed actions are tracked as follow-ups.',
    evidence: [
      { name: 'annual-audit-report-2026.pdf', size: 1_284_500 },
      { name: 'audit-committee-presentation.pptx', size: 2_106_300 },
    ],
    submittedBy: 'Sarah Mitchell', submittedAt: D('2026-11-17T11:30:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-015', type: ClosureRequestTypes.AuditPlan,
    details: {
      closureType: AuditPlanClosureTypes.PartiallyCompleted, completedOn: D('2026-11-12'), conclusion: 'needs-improvement',
      limitations: 'Two planned scopes were deferred to next year after the ERP migration moved their go-live date; '
        + 'the remaining scopes were fully covered.',
    },
    remarks: 'Plan closed with the deferred scopes noted as limitations. Findings from the completed scopes '
      + 'were reported and carried into the follow-up register.',
    evidence: [{ name: 'plan-closure-memo.pdf', size: 318_700 }],
    submittedBy: 'Bob Thompson', submittedAt: D('2026-11-18T14:15:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-016', type: ClosureRequestTypes.AuditPlan,
    // approvedById is a UserService id ('u2' = Michael Chen).
    details: { closureType: AuditPlanClosureTypes.Cancelled, approvedById: 'u2', approvedBy: 'Michael Chen' },
    remarks: 'The division is being restructured and merged next quarter. The audit committee agreed to withdraw '
      + 'this plan and issue a new one for the merged division.',
    evidence: [{ name: 'audit-committee-resolution.pdf', size: 205_900 }],
    submittedBy: 'Karim Aziz', submittedAt: D('2026-11-19T09:40:00'),
    status: ClosureRequestStatuses.PendingReview,
  },

  /* ── Risk closures ────────────────────────────────────────────────── */
  {
    id: 'CLR-019', type: ClosureRequestTypes.Risk,
    details: {
      reason: RiskClosureReasons.Mitigated, closureDate: D('2026-11-14'),
      controlEffectiveness: RiskControlEffectiveness.Strong, likelihood: 2,
    },
    remarks: 'Compensating controls are now in place and operating: a monthly owner review with documented sign-off. '
      + 'Three consecutive months of testing showed no exceptions.',
    evidence: [
      { name: 'control-testing-results.xlsx', size: 118_400 },
      { name: 'owner-review-signoff.pdf', size: 204_700 },
    ],
    submittedBy: 'Aisha Rahman', submittedAt: D('2026-11-18T10:30:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-020', type: ClosureRequestTypes.Risk,
    details: {
      reason: RiskClosureReasons.Accepted, closureDate: D('2026-11-16'),
      controlEffectiveness: RiskControlEffectiveness.Moderate,
    },
    remarks: 'Residual exposure is within the approved risk appetite. Management accepts the risk and will '
      + 'reassess it in the next annual risk assessment.',
    evidence: [{ name: 'risk-acceptance-approval.pdf', size: 142_900 }],
    submittedBy: 'James Okafor', submittedAt: D('2026-11-19T14:05:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
  {
    id: 'CLR-021', type: ClosureRequestTypes.Risk,
    details: {
      reason: RiskClosureReasons.NoLongerApplicable, closureDate: D('2026-11-17'),
      controlEffectiveness: RiskControlEffectiveness.Strong, likelihood: 1,
    },
    remarks: 'The activity that gave rise to this risk was discontinued at the end of October. '
      + 'No related transactions have been recorded since.',
    evidence: [],
    submittedBy: 'Priya Nair', submittedAt: D('2026-11-20T09:15:00'),
    status: ClosureRequestStatuses.PendingReview,
  },
];
