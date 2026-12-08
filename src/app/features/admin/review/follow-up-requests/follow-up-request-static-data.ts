// Mock data for the Follow-up Requests review queue (list/follow-up-requests-list.component.ts).
//
// A "new" seed holds the follow-up the requester submitted from the Add
// Follow-up drawer; an "update" seed holds only the fields they changed on an
// existing follow-up. The finding title and Company → Division → Sub-Division
// path come from MOCK_FINDINGS, and update requests start from the real
// follow-up in MOCK_PLANS, so the queue matches the Findings and Follow-up
// pages. A seed whose finding or follow-up is missing is left out.
//
//
// The functions that build the queue live in services/follow-up-request.service.ts.

import type { FindingOwner } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import { FindingSeverities } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { FollowupRequestStatuses, FollowupRequestTypes, FollowupReviewActions } from './constants/follow-up-requests.constants';
import type { NewFollowupRequestSeed, UpdateFollowupRequestSeed } from './models/follow-up-request.model';

const D = (iso: string) => new Date(iso);

/** Owners use UserService ids so the drawer's Owner dropdown shows them. */
const OWNERS = {
  sarah:   { id: 'u1', fullName: 'Sarah Johnson' },
  michael: { id: 'u2', fullName: 'Michael Chen' },
  amy:     { id: 'u3', fullName: 'Amy Elsner' },
  ioni:    { id: 'u4', fullName: 'Ioni Bowcher' },
  stephen: { id: 'u8', fullName: 'Stephen Shaw' },
} satisfies Record<string, FindingOwner>;

export const FOLLOWUP_REQUEST_SEEDS: (NewFollowupRequestSeed | UpdateFollowupRequestSeed)[] = [
  /* ── New follow-ups ───────────────────────────────────────────────── */
  {
    id: 'FUR-001', type: FollowupRequestTypes.New, findingId: 'FND-017',
    details: {
      title: 'Credit Limit Override Controls Follow-up',
      description: 'Restrict credit-limit overrides to the Credit Controller role, add a system approval step and '
        + 'review a monthly override report with Finance.',
      severity: FindingSeverities.High,
      startDate: D('2026-11-24'), endDate: D('2027-02-26'),
      owner: OWNERS.sarah,
    },
    justification: 'Management agreed the action plan in the closing meeting; target date aligned with the Q1 ERP release.',
    submittedBy: 'Aisha Rahman', submittedAt: D('2026-11-17T10:15:00'),
    status: FollowupRequestStatuses.PendingReview,
  },
  {
    id: 'FUR-002', type: FollowupRequestTypes.New, findingId: 'FND-010',
    details: {
      title: 'Disaster Recovery Testing Follow-up',
      description: 'Run a full DR failover test for the ERP and warehouse systems and document recovery times against the RTO.',
      severity: FindingSeverities.High,
      startDate: D('2026-12-01'), endDate: D('2027-03-31'),
      owner: OWNERS.ioni,
    },
    justification: 'IT has booked the DR test window for March; follow-up tracks the test and the lessons-learned report.',
    submittedBy: 'James Okafor', submittedAt: D('2026-11-18T14:40:00'),
    status: FollowupRequestStatuses.PendingReview,
  },
  {
    id: 'FUR-003', type: FollowupRequestTypes.New, findingId: 'FND-020',
    details: {
      title: 'Suspense Account Clearance Follow-up',
      description: 'Investigate and clear the suspense account balance, then introduce a weekly suspense review with sign-off.',
      severity: FindingSeverities.Critical,
      startDate: D('2026-11-20'), endDate: D('2027-01-15'),
      owner: OWNERS.michael,
    },
    justification: 'Balance exceeds the AED 250,000 threshold; the CFO asked for a short remediation window.',
    submittedBy: 'Marcus Johnson', submittedAt: D('2026-11-19T09:05:00'),
    status: FollowupRequestStatuses.PendingReview,
  },
  {
    id: 'FUR-004', type: FollowupRequestTypes.New, findingId: 'FND-019',
    details: {
      title: 'Warehouse Terminal Login Follow-up',
      description: 'Replace the shared login on scanning terminals with named badge logins.',
      severity: FindingSeverities.Low,
      startDate: D('2026-11-25'), endDate: D('2027-01-30'),
      owner: OWNERS.stephen,
    },
    justification: 'Badge readers are already installed; only the terminal configuration change is outstanding.',
    submittedBy: 'Priya Nair', submittedAt: D('2026-11-19T16:30:00'),
    status: FollowupRequestStatuses.PendingReview,
  },

  /* ── Updates to existing follow-ups ───────────────────────────────── */
  {
    id: 'FUR-005', type: FollowupRequestTypes.Update, planId: 'AP-2026-006',
    changes: { endDate: D('2027-01-31') },
    justification: 'Root-cause coding of historic variances needs the new inventory module, which goes live in January.',
    submittedBy: 'Emily Rodriguez', submittedAt: D('2026-11-16T11:20:00'),
    status: FollowupRequestStatuses.PendingReview,
  },
  {
    id: 'FUR-006', type: FollowupRequestTypes.Update, planId: 'AP-2026-002',
    changes: { owner: OWNERS.amy, endDate: D('2026-12-31') },
    justification: 'David Kim moved to the infrastructure team; Amy Elsner now owns privileged access reviews.',
    submittedBy: 'Sarah Mitchell', submittedAt: D('2026-11-18T08:50:00'),
    status: FollowupRequestStatuses.PendingReview,
  },
  {
    id: 'FUR-007', type: FollowupRequestTypes.Update, planId: 'AP-2026-001',
    changes: { severity: FindingSeverities.High },
    justification: 'Dual approval is now live for payments above AED 10,000, so the residual risk is lower.',
    submittedBy: 'Karim Aziz', submittedAt: D('2026-11-10T13:00:00'),
    status: FollowupRequestStatuses.Rejected,
    review: {
      action: FollowupReviewActions.Reject, reviewedBy: 'Athul Manoj', reviewedAt: D('2026-11-12T09:30:00'),
      comments: 'Keep the rating until the role matrix change is tested; dual approval alone does not close the gap.',
    },
  },
];
