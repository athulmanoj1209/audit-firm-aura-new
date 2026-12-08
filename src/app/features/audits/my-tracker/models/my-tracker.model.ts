import type { RichAuditFinding } from '@/app/features/audits/audit-execution/findings/models/audit-finding.model';
import type { AuditFollowupPlan } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import type { TrackerTab, TrackerView } from '../constants/my-tracker.constants';

/** Due-date state derived for every tracker row (server-computed once the API lands). */
export interface TrackerRowFlags {
  /** No further action pending (finding closed/rejected, follow-up completed/cancelled). */
  isClosed: boolean;
  /** Past its due/end date, or flagged overdue/escalated by the workflow. */
  isOverdue: boolean;
  /** Still open and due within TRACKER_DUE_SOON_DAYS. */
  isDueSoon: boolean;
  /** Whole days until the due date (negative once it has passed). */
  daysToDue: number;
}

/** A finding where the logged-in user is the Owner / Responsible Person. */
export type MyFinding = RichAuditFinding & TrackerRowFlags;

/** A follow-up where the logged-in user is the Owner / Responsible Person. */
export type MyFollowUp = AuditFollowupPlan & TrackerRowFlags & {
  /** Title of the finding this follow-up remediates, when it can be resolved. */
  findingTitle?: string;
};

/** Counts for one record type, keyed by tracker view. */
export interface TrackerCounts {
  active: number;
  overdue: number;
  dueSoon: number;
  closed: number;
  total: number;
}

/** Numbers behind the summary cards and tab badges. */
export interface TrackerSummary {
  findings: TrackerCounts;
  followUps: TrackerCounts;
}

/** One summary card on the tracker header — clicking it opens `tab` filtered to `view`. */
export interface TrackerSummaryCard {
  key: string;
  label: string;
  icon: string;
  tone: 'primary' | 'danger' | 'warning';
  tab: TrackerTab;
  view: TrackerView;
  value: number;
}
