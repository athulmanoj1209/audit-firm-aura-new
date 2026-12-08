import type { AuditorPlanRow } from '@/app/features/audits/audit-plan/audit-plan/list/audit-plan-list.component';
import type { AuditorScopeRow } from '@/app/features/audits/audit-plan/scope/models/scope-list.model';
import type { TeamAuditWorkload, TeamTaskAgeBucket } from '@/app/features/audits/audit-plan/scope-task/list/scope-task-list.component';
import type { AuditorWorkingPaperRow } from '@/app/features/audits/audit-execution/working-papers/list/working-papers-list.component';
import type { TeamRfiResponseFunnel } from '@/app/features/audits/audit-execution/rfi/rfi-static-data';
import type { getTeamFindingSeverityCounts } from '@/app/features/audits/audit-execution/findings/list/findings-list.component';
import type { AuditTeamMember } from '@/app/features/admin/auditor-dashboard/models/audit-team.model';
import type {
  AuditorTrackerDataset,
  AuditorTrackerExportFormat,
  AuditorTrackerItemType,
  AuditorWorkloadLevel,
  TrackerDateBasis,
  TrackerRecordType,
  TrackerReviewSource,
} from '../constants/auditor-tracker.constants';

/**
 * One piece of the auditor's work — open or finished — flattened to a
 * common shape so History and Download can list and filter every type
 * in one table.
 */
export interface TrackerRecord {
  type: TrackerRecordType;
  /** Module reference (TSK-…, RFI-…); empty when the module has none. */
  id: string;
  title: string;
  /** Audit / scope / linkage context shown under the title. */
  context: string;
  /** The counterparty: auditee owner, management owner, reviewer… */
  owner: string;
  priorityLabel: string;
  /** Raw module status — keys the tag severity. */
  status: string;
  statusLabel: string;
  date: Date | null;
  dateBasis: TrackerDateBasis;
  isOpen: boolean;
  isOverdue: boolean;
}

/** Criteria picked on the Download tab. Empty `types` / `statuses` mean "any". */
export interface TrackerExportCriteria {
  dataset: AuditorTrackerDataset;
  types: TrackerRecordType[];
  statuses: string[];
  dateFrom: Date | null;
  dateTo: Date | null;
  format: AuditorTrackerExportFormat;
}

/** Open / overdue flags every tracked row carries, so one filter works on every table. */
export interface TrackerRowState {
  isOpen: boolean;
  isOverdue: boolean;
}

export type TrackerAuditRow = AuditorPlanRow;

export interface TrackerScopeRow extends AuditorScopeRow, TrackerRowState {}

export interface TrackerTaskRow extends TrackerRowState {
  id: string;
  title: string;
  scope: string;
  scopeJob: string;
  priority: string;
  priorityLabel: string;
  status: string;
  statusLabel: string;
  dueDate: Date;
}

export interface TrackerRfiRow extends TrackerRowState {
  id: string;
  title: string;
  scope: string;
  owner: string;
  status: string;
  statusLabel: string;
  dueDate: Date;
  createdAt: Date;
  hasResponse: boolean;
}

export interface TrackerFindingRow extends TrackerRowState {
  id: string;
  title: string;
  severity: string;
  severityLabel: string;
  status: string;
  statusLabel: string;
  owner: string;
  scope: string;
  subDivision: string;
  dueDate: Date | null;
  isRepeated: boolean;
}

export interface TrackerRecommendationRow extends TrackerRowState {
  id: string;
  title: string;
  findingId: string;
  observationId: string;
  owner: string;
  priority: string;
  priorityLabel: string;
  status: string;
  statusLabel: string;
  dueDate: Date;
}

export interface TrackerWorkingPaperRow extends AuditorWorkingPaperRow, TrackerRowState {}

/** One item waiting for this auditor's review. */
export interface TrackerQueueRow extends TrackerRowState {
  source: TrackerReviewSource;
  id: string;
  title: string;
  /** Audit / scope / org context shown under the title. */
  context: string;
  /** Who submitted it for review. */
  person: string;
  submittedDate: Date | null;
  dueDate: Date | null;
}

/** One row of the Overview's "Needs attention" / "Due soon" lists. */
export interface TrackerWorkItem {
  type: AuditorTrackerItemType;
  id: string;
  title: string;
  context: string;
  dueDate: Date | null;
  /** Positive = days overdue; negative = days until due; null when the item has no real date. */
  dayOffset: number | null;
}

/** One active scope job in "Workload by Scope Job": the auditor's task progress plus the job's own status. */
export interface TrackerJobWorkload extends TeamAuditWorkload {
  status: string;
  periodLabel: string;
  periodEnd: Date;
}

/** One severity bucket of the auditor's findings (same shape the Team Overview chart uses). */
export type TrackerSeverityCount = ReturnType<typeof getTeamFindingSeverityCounts>[number];

/** Everything the tracker shows for one auditor, built in one pass. */
export interface AuditorWorkSnapshot {
  auditor: AuditTeamMember;
  isTeamLead: boolean;
  activeAuditCount: number;
  audits: TrackerAuditRow[];
  scopes: TrackerScopeRow[];
  subScopes: TrackerScopeRow[];
  tasks: TrackerTaskRow[];
  rfis: TrackerRfiRow[];
  findings: TrackerFindingRow[];
  recommendations: TrackerRecommendationRow[];
  workingPapers: TrackerWorkingPaperRow[];
  /** Work waiting for this auditor's review (they are the assigned reviewer). */
  reviewsPending: TrackerQueueRow[];
  attention: TrackerWorkItem[];
  upcoming: TrackerWorkItem[];
  openItemCount: number;
  overdueItemCount: number;
  workloadLevel: AuditorWorkloadLevel;
  workloadByJob: TrackerJobWorkload[];
  taskAging: TeamTaskAgeBucket[];
  rfiFunnel: TeamRfiResponseFunnel;
  findingSeverity: TrackerSeverityCount[];
}
