import { Injectable } from '@angular/core';
import { AUDIT_TEAM } from '@/app/features/admin/auditor-dashboard/data/audit-team.data';
import type { AuditTeamMember } from '@/app/features/admin/auditor-dashboard/models/audit-team.model';
import { AUDITOR_RFI_NO_DIGITS, AUDITOR_RFI_NO_PREFIX } from '@/app/features/admin/auditor-dashboard/constants/auditor-dashboard.constants';
import { countActivePlansForAuditor, getAllPlansForAuditor } from '@/app/features/audits/audit-plan/audit-plan/list/audit-plan-list.component';
import { getScopeRowsForAuditor } from '@/app/features/audits/audit-plan/scope/list/scope-list.component';
import { ScopeLevels, ScopeWorkflowStatuses } from '@/app/features/audits/audit-plan/scope/constants/scope.constants';
import { getAllScopeTasks, getTeamAuditWorkload, getTeamTaskAging } from '@/app/features/audits/audit-plan/scope-task/list/scope-task-list.component';
import { MOCK_SCOPE_JOBS } from '@/app/features/audits/audit-plan/scope-job/list/scope-job-list.component';
import { ScopeJobStatuses } from '@/app/features/audits/audit-plan/scope-job/constants/scope-job.constants';
import { SCOPE_TASK_DASHBOARD_STATUS_LABELS, SCOPE_TASK_PRIORITY_LABELS } from '@/app/features/audits/audit-plan/scope-task/constants/scope-task-labels.constants';
import { getAllEnrichedRfis, getTeamRfiResponseFunnel } from '@/app/features/audits/audit-execution/rfi/rfi-static-data';
import { RfiStatuses } from '@/app/features/audits/audit-execution/rfi/constants/rfi.constants';
import { RFI_STATUS_DEFAULT_LABEL, RFI_STATUS_LABELS } from '@/app/features/audits/audit-execution/rfi/constants/rfi-labels.constants';
import { MOCK_FINDINGS } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import { isOpenFinding, severityLabel, statusLabel } from '@/app/features/audits/audit-execution/findings/services/audit-finding-data.service';
import { OVERDUE_STATUSES } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { getTeamFindingSeverityCounts } from '@/app/features/audits/audit-execution/findings/list/findings-list.component';
import { getObservationsForAuditor } from '@/app/features/audits/audit-execution/observation/list/observation-list.component';
import { getRecommendationsForAuditor } from '@/app/features/audits/audit-execution/recommendation/list/recommendation-list.component';
import { RECOMMENDATION_RESOLVED_STATUSES, isRecommendationOverdue } from '@/app/features/audits/audit-execution/recommendation/constants/recommendation.constants';
import { RECOMMENDATION_PRIORITY_LABELS, RECOMMENDATION_STATUS_LABELS } from '@/app/features/audits/audit-execution/recommendation/constants/recommendation-labels.constants';
import { getWorkingPapersForAuditor } from '@/app/features/audits/audit-execution/working-papers/list/working-papers-list.component';
import { AuditorWorkingPaperStatuses } from '@/app/features/admin/auditor-dashboard/constants/auditor-dashboard.constants';
import { WorkingPaperStatuses, type WorkingPaperStatus } from '@/app/features/audits/audit-execution/working-papers/constants/working-papers.constants';
import { AUDIT_SCOPE_STATIC_COMPANIES } from '@/app/features/audits/audit-plan/scope/audit-scope-static-data';
import type { StaticScope } from '@/app/features/audits/audit-plan/scope/models/scope-static-data.model';
import { divisionAllowsSubDivisions } from '@/app/shared/utils/no-sub-division-message';
import {
  AUDITOR_TRACKER_ACTIVE_SCOPE_JOB_STATUSES,
  AUDITOR_TRACKER_EMPTY_VALUE,
  AUDITOR_TRACKER_MS_PER_DAY,
  AUDITOR_TRACKER_UPCOMING_LIMIT,
  AUDITOR_TRACKER_UPCOMING_WINDOW_DAYS,
  AUDITOR_TRACKER_WORKLOAD_LEVELS,
  AuditorTrackerItemTypes,
  AuditorWorkloadLevels,
  TrackerDateBases,
  TrackerRecordTypes,
  TrackerReviewSources,
  type AuditorTrackerItemType,
  type AuditorWorkloadLevel,
  type TrackerRecordType,
} from '../constants/auditor-tracker.constants';
import type {
  AuditorWorkSnapshot,
  TrackerFindingRow,
  TrackerJobWorkload,
  TrackerQueueRow,
  TrackerRecommendationRow,
  TrackerRecord,
  TrackerRfiRow,
  TrackerRowState,
  TrackerScopeRow,
  TrackerTaskRow,
  TrackerWorkingPaperRow,
  TrackerWorkItem,
} from '../models/auditor-tracker.model';

/*
 * Row builders return every item, open and closed. The Current view's
 * snapshot keeps OPEN work only (via `onlyOpen`), so its tables, counts and
 * charts all agree; History and Download read the full set via getRecords().
 */
const CLOSED_SCOPE_STATUSES: string[] = [ScopeWorkflowStatuses.Completed, ScopeWorkflowStatuses.Approved];
/** Display labels (AUDITOR_PLAN_STATUS_LABELS) of audits that are finished. */
const CLOSED_AUDIT_STATUS_LABELS: string[] = ['Completed', 'Cancelled'];

function onlyOpen<T extends TrackerRowState>(rows: T[]): T[] {
  return rows.filter(r => r.isOpen);
}

/** Working-paper statuses that sit with the reviewer. */
const WP_AWAITING_REVIEW: WorkingPaperStatus[] = [WorkingPaperStatuses.Prepared, WorkingPaperStatuses.UnderReview];

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

function bySubmittedDate(a: { submittedDate: Date | null }, b: { submittedDate: Date | null }): number {
  return (a.submittedDate?.getTime() ?? Infinity) - (b.submittedDate?.getTime() ?? Infinity);
}

/** Every scope / sub-scope with its org context — same inclusion rules as the Scope Requests queue. */
function allStaticScopes(): { scope: StaticScope; context: string }[] {
  const out: { scope: StaticScope; context: string }[] = [];
  for (const company of AUDIT_SCOPE_STATIC_COMPANIES) {
    for (const division of company.divisions) {
      for (const scope of division.scopes ?? []) out.push({ scope, context: division.divisionName });
      if (!divisionAllowsSubDivisions(division.divisionCode, company.id)) continue;
      for (const dept of division.subDivisions) {
        for (const scope of dept.scopes) out.push({ scope, context: `${division.divisionName} › ${dept.subDivisionName}` });
      }
    }
  }
  return out;
}

const OPEN_RFI_LATE_STATUSES: string[] = [RfiStatuses.Pending, RfiStatuses.Reopened];

function startOfDay(d: Date): number {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy.getTime();
}

/** Whole days `due` is past `today` (negative = still in the future). */
function daysPast(due: Date, today: Date): number {
  return Math.round((startOfDay(today) - startOfDay(due)) / AUDITOR_TRACKER_MS_PER_DAY);
}

/**
 * Builds the Auditor Work Tracker's view of one auditor. Every number is
 * computed from the same per-auditor / team helpers the Auditor Dashboard
 * uses (team helpers are called with a one-person team), so the tracker and
 * the dashboard never disagree. Swap the helper calls for one
 * `GET /auditors/{id}/workload` call once the backend exists.
 */
@Injectable({ providedIn: 'root' })
export class AuditorTrackerService {

  getSnapshot(auditor: AuditTeamMember, today: Date = new Date()): AuditorWorkSnapshot {
    const ids = [auditor.id];

    const all = this.allRows(auditor, today);
    const scopes = onlyOpen(all.scopes);
    const subScopes = onlyOpen(all.subScopes);
    const tasks = onlyOpen(all.tasks);
    const rfis = onlyOpen(all.rfis);
    const findings = onlyOpen(all.findings);
    const recommendations = onlyOpen(all.recommendations);
    const workingPapers = onlyOpen(all.workingPapers);
    const reviewsPending = this.reviewsPendingRows(auditor, today);

    const workItems: { type: AuditorTrackerItemType; rows: (TrackerRowState & { id: string; title: string; dueDate: Date | null })[]; context: (row: any) => string }[] = [
      { type: AuditorTrackerItemTypes.Task, rows: tasks, context: (r: TrackerTaskRow) => r.scope },
      { type: AuditorTrackerItemTypes.Rfi, rows: rfis, context: (r: TrackerRfiRow) => r.owner },
      { type: AuditorTrackerItemTypes.Finding, rows: findings, context: (r: TrackerFindingRow) => r.owner },
      { type: AuditorTrackerItemTypes.Recommendation, rows: recommendations, context: (r: TrackerRecommendationRow) => r.owner },
    ];

    const toItem = (type: AuditorTrackerItemType, row: { id: string; title: string; dueDate: Date | null }, context: string): TrackerWorkItem => ({
      type, id: row.id, title: row.title, context, dueDate: row.dueDate,
      dayOffset: row.dueDate ? daysPast(row.dueDate, today) : null,
    });

    const overdueScopes: TrackerWorkItem[] = [...scopes, ...subScopes]
      .filter(s => s.isOverdue)
      .map(s => ({ type: AuditorTrackerItemTypes.Scope, id: s.scope, title: s.scope, context: s.audit, dueDate: null, dayOffset: null }));

    const allOverdue = [
      ...workItems.flatMap(group => group.rows.filter(r => r.isOverdue).map(r => toItem(group.type, r, group.context(r)))),
      ...overdueScopes,
    ].sort((a, b) => (b.dayOffset ?? 0) - (a.dayOffset ?? 0));

    const upcoming = workItems
      .flatMap(group => group.rows
        .filter(r => r.isOpen && !r.isOverdue && r.dueDate)
        .map(r => toItem(group.type, r, group.context(r))))
      .filter(item => item.dayOffset !== null && item.dayOffset <= 0 && -item.dayOffset <= AUDITOR_TRACKER_UPCOMING_WINDOW_DAYS)
      .sort((a, b) => (b.dayOffset ?? 0) - (a.dayOffset ?? 0));

    // reviewsPending is NOT added here: scopes / sub-scopes and working papers
    // already include the ones this auditor reviews, so adding it would count
    // the same item twice.
    const openItemCount =
      [scopes, subScopes, tasks, rfis, findings, recommendations, workingPapers]
        .reduce((total, rows: TrackerRowState[]) => total + rows.filter(r => r.isOpen).length, 0);

    return {
      auditor,
      isTeamLead: AUDIT_TEAM.leadId === auditor.id,
      activeAuditCount: countActivePlansForAuditor(auditor.name),
      audits: all.audits.filter(a => !CLOSED_AUDIT_STATUS_LABELS.includes(a.status)),
      scopes,
      subScopes,
      tasks,
      rfis,
      findings,
      recommendations,
      workingPapers,
      reviewsPending,
      attention: allOverdue,
      upcoming: upcoming.slice(0, AUDITOR_TRACKER_UPCOMING_LIMIT),
      openItemCount,
      overdueItemCount: allOverdue.length,
      workloadLevel: this.workloadLevel(openItemCount),
      workloadByJob: this.activeJobWorkload(ids),
      taskAging: getTeamTaskAging(ids, today),
      rfiFunnel: getTeamRfiResponseFunnel(ids),
      // Same buckets/labels as the Team Overview chart, counted over this auditor's OPEN findings only.
      findingSeverity: getTeamFindingSeverityCounts(ids).map(bucket => ({ ...bucket, count: findings.filter(f => f.severity === bucket.severity).length })),
    };
  }

  /**
   * Every piece of this auditor's work — open AND finished — as flat
   * records, for the History tab and the Download export. Open records
   * here are exactly the items the Current view counts.
   */
  getRecords(auditor: AuditTeamMember, today: Date = new Date()): TrackerRecord[] {
    const all = this.allRows(auditor, today);
    const T = TrackerRecordTypes;
    const B = TrackerDateBases;
    const join = (...parts: (string | undefined | null)[]) => parts.filter(p => p && p !== AUDITOR_TRACKER_EMPTY_VALUE).join(' · ') || AUDITOR_TRACKER_EMPTY_VALUE;
    const scopeRecord = (type: TrackerRecordType, s: TrackerScopeRow, context: string): TrackerRecord => ({
      type, id: '', title: s.scope, context, owner: AUDITOR_TRACKER_EMPTY_VALUE,
      priorityLabel: s.priority, status: s.status, statusLabel: s.status,
      date: toDate(s.dueDate), dateBasis: B.Due, isOpen: s.isOpen, isOverdue: s.isOverdue,
    });

    return [
      ...all.audits.map((a): TrackerRecord => {
        const isOpen = !CLOSED_AUDIT_STATUS_LABELS.includes(a.status);
        const date = toDate(a.dueDate);
        return {
          type: T.Audit, id: '', title: a.audit, context: join(a.subDivision, a.phase), owner: AUDITOR_TRACKER_EMPTY_VALUE,
          priorityLabel: AUDITOR_TRACKER_EMPTY_VALUE, status: a.status, statusLabel: a.status,
          date, dateBasis: B.Due, isOpen, isOverdue: isOpen && !!date && daysPast(date, today) > 0,
        };
      }),
      ...all.scopes.map(s => scopeRecord(T.Scope, s, s.audit)),
      ...all.subScopes.map(s => scopeRecord(T.SubScope, s, join(s.parentScopeName, s.audit))),
      ...all.tasks.map((t): TrackerRecord => ({
        type: T.Task, id: t.id, title: t.title, context: join(t.scope, t.scopeJob), owner: AUDITOR_TRACKER_EMPTY_VALUE,
        priorityLabel: t.priorityLabel, status: t.status, statusLabel: t.statusLabel,
        date: t.dueDate, dateBasis: B.Due, isOpen: t.isOpen, isOverdue: t.isOverdue,
      })),
      ...all.rfis.map((r): TrackerRecord => ({
        type: T.Rfi, id: r.id, title: r.title, context: r.scope, owner: r.owner,
        priorityLabel: AUDITOR_TRACKER_EMPTY_VALUE, status: r.status, statusLabel: r.statusLabel,
        date: r.dueDate, dateBasis: B.Due, isOpen: r.isOpen, isOverdue: r.isOverdue,
      })),
      ...all.findings.map((f): TrackerRecord => ({
        type: T.Finding, id: f.id, title: f.title, context: join(f.subDivision, f.scope), owner: f.owner,
        priorityLabel: f.severityLabel, status: f.status, statusLabel: f.statusLabel,
        date: f.dueDate, dateBasis: B.ResponseDue, isOpen: f.isOpen, isOverdue: f.isOverdue,
      })),
      ...all.recommendations.map((r): TrackerRecord => ({
        type: T.Recommendation, id: r.id, title: r.title, context: join(r.findingId, r.observationId), owner: r.owner,
        priorityLabel: r.priorityLabel, status: r.status, statusLabel: r.statusLabel,
        date: r.dueDate, dateBasis: B.Target, isOpen: r.isOpen, isOverdue: r.isOverdue,
      })),
      ...all.workingPapers.map((w): TrackerRecord => ({
        type: T.WorkingPaper, id: w.detail.id, title: w.paper, context: w.scope, owner: w.detail.reviewedBy ?? AUDITOR_TRACKER_EMPTY_VALUE,
        priorityLabel: AUDITOR_TRACKER_EMPTY_VALUE, status: w.status, statusLabel: w.status,
        date: toDate(w.detail.reviewedDate ?? w.detail.preparedDate), dateBasis: B.LastUpdated, isOpen: w.isOpen, isOverdue: w.isOverdue,
      })),
    ];
  }

  /**
   * Every row of every type for one auditor, open and closed. Recommendations
   * are linked through ALL of the auditor's findings (not just open ones), so
   * work on a closed finding still shows up.
   */
  private allRows(auditor: AuditTeamMember, today: Date) {
    const findings = this.findingRows(auditor.id, today);
    const observationIds = getObservationsForAuditor(auditor.name).map(o => o.detail.id);
    return {
      audits: getAllPlansForAuditor(auditor.name),
      scopes: this.scopeRows(auditor.id, ScopeLevels.Scope),
      subScopes: this.scopeRows(auditor.id, ScopeLevels.SubScope),
      tasks: this.taskRows(auditor.id),
      rfis: this.rfiRows(auditor.id, today),
      findings,
      recommendations: this.recommendationRows(findings.map(f => f.id), observationIds),
      workingPapers: this.workingPaperRows(auditor.name),
    };
  }

  /**
   * The auditor's task progress per scope job (same numbers as the Team
   * Overview's Workload Distribution), kept to jobs that are still running —
   * job status In Progress or Overdue and not deactivated. Overdue jobs first,
   * then the job closest to its period end.
   */
  private activeJobWorkload(ids: string[]): TrackerJobWorkload[] {
    const jobs = new Map(MOCK_SCOPE_JOBS.map(job => [job.id, job]));
    return getTeamAuditWorkload(ids)
      .flatMap(row => {
        const job = jobs.get(row.auditId);
        if (!job || job.isActive === false || !AUDITOR_TRACKER_ACTIVE_SCOPE_JOB_STATUSES.includes(job.status)) return [];
        return [{ ...row, status: job.status, periodLabel: job.periodLabel, periodEnd: new Date(job.periodEnd) }];
      })
      .sort((a, b) =>
        Number(b.status === ScopeJobStatuses.Overdue) - Number(a.status === ScopeJobStatuses.Overdue) ||
        a.periodEnd.getTime() - b.periodEnd.getTime());
  }

  private workloadLevel(openItems: number): AuditorWorkloadLevel {
    if (openItems >= AUDITOR_TRACKER_WORKLOAD_LEVELS.Heavy) return AuditorWorkloadLevels.Heavy;
    if (openItems >= AUDITOR_TRACKER_WORKLOAD_LEVELS.Balanced) return AuditorWorkloadLevels.Balanced;
    return AuditorWorkloadLevels.Light;
  }

  private scopeRows(auditorId: string, level: typeof ScopeLevels[keyof typeof ScopeLevels]): TrackerScopeRow[] {
    return getScopeRowsForAuditor(auditorId, level).map(row => ({
      ...row,
      isOpen: !CLOSED_SCOPE_STATUSES.includes(row.status),
      isOverdue: row.status === ScopeWorkflowStatuses.Overdue,
    }));
  }

  private taskRows(auditorId: string): TrackerTaskRow[] {
    return getAllScopeTasks()
      .filter(task => task.assignedTo === auditorId)
      .map(task => ({
        id: task.id,
        title: task.title,
        scope: task.scopeName,
        scopeJob: task.scopeJobTitle,
        priority: task.priority,
        priorityLabel: SCOPE_TASK_PRIORITY_LABELS[task.priority] ?? task.priority,
        status: task.status,
        statusLabel: SCOPE_TASK_DASHBOARD_STATUS_LABELS[task.status] ?? task.status,
        dueDate: task.dueDate,
        isOpen: task.status !== 'completed',
        isOverdue: task.status === 'overdue',
      }))
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  }

  private rfiRows(auditorId: string, today: Date): TrackerRfiRow[] {
    return getAllEnrichedRfis()
      .filter(rfi => rfi.auditorIds?.includes(auditorId))
      .map(rfi => {
        const isOpen = rfi.status !== RfiStatuses.Completed;
        const scope = [rfi.scopeLabel, rfi.subScopeLabel].filter(Boolean).join(' › ') || AUDITOR_TRACKER_EMPTY_VALUE;
        return {
          id: `${AUDITOR_RFI_NO_PREFIX}${String(rfi.id).padStart(AUDITOR_RFI_NO_DIGITS, '0')}`,
          title: rfi.title,
          scope,
          owner: rfi.ownerLabel || AUDITOR_TRACKER_EMPTY_VALUE,
          status: rfi.status,
          statusLabel: RFI_STATUS_LABELS[rfi.status] ?? RFI_STATUS_DEFAULT_LABEL,
          dueDate: rfi.dueDate,
          createdAt: rfi.createdAt,
          hasResponse: !!rfi.response,
          isOpen,
          isOverdue: rfi.status === RfiStatuses.Overdue ||
            (OPEN_RFI_LATE_STATUSES.includes(rfi.status) && daysPast(rfi.dueDate, today) > 0),
        };
      })
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  }

  private findingRows(auditorId: string, today: Date): TrackerFindingRow[] {
    return MOCK_FINDINGS
      .filter(f => f.assignedAuditor?.id === auditorId)
      .map(f => {
        const isOpen = isOpenFinding(f);
        const dueDate = f.dueDate ? new Date(f.dueDate) : null;
        return {
          id: f.id,
          title: f.title,
          severity: f.severity,
          severityLabel: severityLabel(f.severity),
          status: f.status,
          statusLabel: statusLabel(f.status),
          owner: f.owner?.fullName ?? AUDITOR_TRACKER_EMPTY_VALUE,
          scope: f.scope ?? AUDITOR_TRACKER_EMPTY_VALUE,
          subDivision: f.subDivision,
          dueDate,
          isRepeated: !!f.isRepeated,
          isOpen,
          isOverdue: OVERDUE_STATUSES.includes(f.status) || (isOpen && !!dueDate && daysPast(dueDate, today) > 0),
        };
      })
      .sort((a, b) => (a.dueDate?.getTime() ?? Infinity) - (b.dueDate?.getTime() ?? Infinity));
  }

  private recommendationRows(findingIds: string[], observationIds: string[]): TrackerRecommendationRow[] {
    return getRecommendationsForAuditor(findingIds, observationIds)
      .map(r => ({
        id: r.id,
        title: r.title,
        findingId: r.findingId,
        observationId: r.observationId,
        owner: r.assignedTo || AUDITOR_TRACKER_EMPTY_VALUE,
        priority: r.priority,
        priorityLabel: RECOMMENDATION_PRIORITY_LABELS[r.priority] ?? r.priority,
        status: r.status,
        statusLabel: RECOMMENDATION_STATUS_LABELS[r.status] ?? r.status,
        dueDate: new Date(r.dueDate),
        isOpen: !RECOMMENDATION_RESOLVED_STATUSES.includes(r.status),
        isOverdue: isRecommendationOverdue(r),
      }))
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  }

  /* ── Reviews pending (this auditor is the reviewer) ─────────────── */

  /**
   * Work waiting for this auditor's review:
   *  - scopes / sub-scopes where they are an assigned reviewer and the
   *    workflow status is "Pending Review";
   *  - working papers where they are the reviewer and the paper is
   *    prepared or under review.
   * Oldest submission first, so the longest-waiting item is on top.
   */
  private reviewsPendingRows(auditor: AuditTeamMember, today: Date): TrackerQueueRow[] {
    const scopeRows: TrackerQueueRow[] = allStaticScopes()
      .filter(({ scope }) => scope.assignedReviewers?.includes(auditor.id) && scope.workflowStatus === ScopeWorkflowStatuses.PendingReview)
      .map(({ scope, context }) => this.queueRow({
        source: scope.parentScopeId ? TrackerReviewSources.SubScope : TrackerReviewSources.Scope,
        id: scope.id,
        title: scope.scopeName,
        context,
        person: scope.submittedBy ?? AUDITOR_TRACKER_EMPTY_VALUE,
        submittedDate: toDate(scope.submittedDate),
        dueDate: toDate(scope.dueDate ?? scope.endDate),
      }, today));

    const paperRows: TrackerQueueRow[] = getWorkingPapersForAuditor(auditor.name)
      .map(row => row.detail)
      .filter(wp => wp.reviewedBy === auditor.name && WP_AWAITING_REVIEW.includes(wp.status))
      .map(wp => this.queueRow({
        source: TrackerReviewSources.WorkingPaper,
        id: wp.id,
        title: wp.title,
        context: [wp.scope, wp.subscope].filter(Boolean).join(' › '),
        person: wp.preparedBy,
        submittedDate: toDate(wp.preparedDate),
        dueDate: null,
      }, today));

    return [...scopeRows, ...paperRows].sort(bySubmittedDate);
  }

  /** Every pending review is open; it is overdue once its due date has passed. */
  private queueRow(row: Omit<TrackerQueueRow, 'isOpen' | 'isOverdue'>, today: Date): TrackerQueueRow {
    return { ...row, isOpen: true, isOverdue: !!row.dueDate && daysPast(row.dueDate, today) > 0 };
  }

  private workingPaperRows(auditorName: string): TrackerWorkingPaperRow[] {
    return getWorkingPapersForAuditor(auditorName).map(row => ({
      ...row,
      isOpen: row.detail.status !== AuditorWorkingPaperStatuses.Approved,
      isOverdue: false,
    }));
  }
}
