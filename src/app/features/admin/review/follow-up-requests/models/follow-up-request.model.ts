import type { FindingSeverity } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import type { FindingOwner } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';

import type {
  FollowupRequestStatus,
  FollowupRequestTypes,
  FollowupRequestType,
  FollowupReviewAction,
} from '../constants/follow-up-requests.constants';

/** A recorded review decision. */
export interface FollowupRequestReview {
  action: FollowupReviewAction;
  comments: string;
  reviewedBy: string;
  reviewedAt: Date;
}

/** The follow-up values a request proposes (the whole follow-up for new ones, the edited one for updates). */
export interface FollowupRequestDetails {
  title: string;
  description: string;
  severity: FindingSeverity;
  startDate: Date;
  endDate: Date;
  owner?: FindingOwner;
}

export interface FollowupRequest extends FollowupRequestDetails {
  /** Request id ("FUR-001"). */
  id: string;
  type: FollowupRequestType;
  /** Update requests: the follow-up being changed ("AP-2026-004"). */
  planId?: string;
  /** The finding the follow-up remediates. */
  findingId: string;
  findingTitle: string;
  company: string;
  division: string;
  subDivision: string;
  /** Update requests: labels of the fields the requester changed. */
  changedFields: string[];
  /** Requester's note explaining the request. */
  justification: string;
  submittedBy: string;
  submittedAt: Date;
  status: FollowupRequestStatus;
  review?: FollowupRequestReview;
}

/* ── Mock seeds (follow-up-request-static-data.ts) ─────────────────── */

export interface FollowupRequestSeedBase {
  id: string;
  justification: string;
  submittedBy: string;
  submittedAt: Date;
  status: FollowupRequestStatus;
  review?: FollowupRequestReview;
}

export interface NewFollowupRequestSeed extends FollowupRequestSeedBase {
  type: typeof FollowupRequestTypes.New;
  findingId: string;
  details: FollowupRequestDetails;
}

export interface UpdateFollowupRequestSeed extends FollowupRequestSeedBase {
  type: typeof FollowupRequestTypes.Update;
  planId: string;
  changes: Partial<FollowupRequestDetails>;
}
