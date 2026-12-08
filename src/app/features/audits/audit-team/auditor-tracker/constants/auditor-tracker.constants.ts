/* ── Auditor Work Tracker ─────────────────────────────────────────────────
 * Head-of-Audit view of everything one auditor is holding: audits, scopes,
 * sub-scopes, tasks, RFIs, findings, recommendations and working papers.
 * Translated text ($localize) stays in the component; only keys, thresholds
 * and severity maps live here.
 */

import type { DashboardTagSeverity } from '@/app/features/admin/auditor-dashboard/constants/auditor-dashboard-labels.constants';

/** Top-level views: open work, finished work, and the export form. */
export const AuditorTrackerViews = {
  Ongoing: 'ongoing',
  History: 'history',
  Download: 'download',
} as const;
export type AuditorTrackerView = typeof AuditorTrackerViews[keyof typeof AuditorTrackerViews];

/** Every kind of record the tracker knows about (used by History and Download). */
export const TrackerRecordTypes = {
  Audit: 'audit',
  Scope: 'scope',
  SubScope: 'subscope',
  Task: 'task',
  Rfi: 'rfi',
  Finding: 'finding',
  Recommendation: 'recommendation',
  WorkingPaper: 'working-paper',
} as const;
export type TrackerRecordType = typeof TrackerRecordTypes[keyof typeof TrackerRecordTypes];

export const TRACKER_RECORD_TYPE_ORDER: TrackerRecordType[] = Object.values(TrackerRecordTypes);

export const TRACKER_RECORD_TYPE_ICONS: Record<TrackerRecordType, string> = {
  audit: 'pi pi-briefcase',
  scope: 'pi pi-list',
  subscope: 'pi pi-sitemap',
  task: 'pi pi-check-square',
  rfi: 'pi pi-file',
  finding: 'pi pi-exclamation-circle',
  recommendation: 'pi pi-lightbulb',
  'working-paper': 'pi pi-file-edit',
};

/** What a record's date means — drives the date-range filter and the export's "Date Basis" column. */
export const TrackerDateBases = {
  Due: 'due',
  ResponseDue: 'response-due',
  Target: 'target',
  LastUpdated: 'last-updated',
} as const;
export type TrackerDateBasis = typeof TrackerDateBases[keyof typeof TrackerDateBases];

/** Which records a download includes. */
export const AuditorTrackerDatasets = {
  Ongoing: 'ongoing',
  Completed: 'completed',
  All: 'all',
} as const;
export type AuditorTrackerDataset = typeof AuditorTrackerDatasets[keyof typeof AuditorTrackerDatasets];

export const AuditorTrackerExportFormats = {
  Excel: 'xlsx',
  Csv: 'csv',
} as const;
export type AuditorTrackerExportFormat = typeof AuditorTrackerExportFormats[keyof typeof AuditorTrackerExportFormats];

export const AUDITOR_TRACKER_EXPORT_FILE_PREFIX = 'auditor-work';

export const AuditorTrackerTabs = {
  Overview: 'overview',
  AuditsScopes: 'audits-scopes',
  Tasks: 'tasks',
  Rfis: 'rfis',
  Findings: 'findings',
  Recommendations: 'recommendations',
  WorkingPapers: 'working-papers',
  Reviews: 'reviews',
} as const;
export type AuditorTrackerTab = typeof AuditorTrackerTabs[keyof typeof AuditorTrackerTabs];

/** Filter chips shown above every work-item table (tables only ever hold open items). */
export const AuditorTrackerRowFilters = {
  All: 'all',
  Overdue: 'overdue',
} as const;
export type AuditorTrackerRowFilter = typeof AuditorTrackerRowFilters[keyof typeof AuditorTrackerRowFilters];

/** Kinds of work item that can appear in "Needs attention" / "Due soon". */
export const AuditorTrackerItemTypes = {
  Scope: 'scope',
  Task: 'task',
  Rfi: 'rfi',
  Finding: 'finding',
  Recommendation: 'recommendation',
} as const;
export type AuditorTrackerItemType = typeof AuditorTrackerItemTypes[keyof typeof AuditorTrackerItemTypes];

/** Icon + tab each work-item type opens. */
export const AUDITOR_TRACKER_ITEM_TYPE_CONFIG: Record<AuditorTrackerItemType, { icon: string; tab: AuditorTrackerTab }> = {
  scope: { icon: 'pi pi-sitemap', tab: AuditorTrackerTabs.AuditsScopes },
  task: { icon: 'pi pi-check-square', tab: AuditorTrackerTabs.Tasks },
  rfi: { icon: 'pi pi-file', tab: AuditorTrackerTabs.Rfis },
  finding: { icon: 'pi pi-exclamation-circle', tab: AuditorTrackerTabs.Findings },
  recommendation: { icon: 'pi pi-lightbulb', tab: AuditorTrackerTabs.Recommendations },
};

/* ── Reviews pending ──────────────────────────────────────────────────
 * Work waiting for THIS auditor to review it — they are the assigned
 * reviewer. Only scopes / sub-scopes and working papers carry a named
 * reviewer today, so those are the sources.
 */

export const TrackerReviewSources = {
  Scope: 'scope',
  SubScope: 'subscope',
  WorkingPaper: 'working-paper',
} as const;
export type TrackerReviewSource = typeof TrackerReviewSources[keyof typeof TrackerReviewSources];

export const TRACKER_REVIEW_SOURCE_ICONS: Record<TrackerReviewSource, string> = {
  scope: 'pi pi-list',
  subscope: 'pi pi-sitemap',
  'working-paper': 'pi pi-file-edit',
};

/** Admin › Review queue each item is reviewed in (opened from the row's "Open" link). */
export const TRACKER_REVIEW_SOURCE_ROUTES: Record<TrackerReviewSource, string> = {
  scope: '/admin/review/scope-requests',
  subscope: '/admin/review/scope-requests',
  'working-paper': '/admin/review/working-papers',
};

/** Days waiting after which a pending review is highlighted. */
export const AUDITOR_TRACKER_REVIEW_WAIT_WARNING_DAYS = 7;

export const AUDITOR_TRACKER_QUERY_PARAMS = {
  AuditorId: 'auditorId',
  View: 'view',
  Tab: 'tab',
  Filter: 'filter',
} as const;

/* ── Configuration ────────────────────────────────────────────────────── */

export const AUDITOR_TRACKER_PAGE_SIZE = 8;
export const AUDITOR_TRACKER_PAGE_SIZE_OPTIONS: number[] = [8, 15, 30];
export const AUDITOR_TRACKER_WORKLOAD_PAGE_SIZE = 4;
/** Rows per page in the Overview's "Needs attention" list. */
export const AUDITOR_TRACKER_ATTENTION_PAGE_SIZE = 6;
/** Max rows in the Overview's "Due soon" list. */
export const AUDITOR_TRACKER_UPCOMING_LIMIT = 6;
/** "Due soon" looks this many days ahead. */
export const AUDITOR_TRACKER_UPCOMING_WINDOW_DAYS = 14;

/** Open work items at/above which an auditor's load is shown as Heavy / Balanced (else Light). */
export const AUDITOR_TRACKER_WORKLOAD_LEVELS = {
  Heavy: 40,
  Balanced: 15,
} as const;
export const AuditorWorkloadLevels = {
  Light: 'light',
  Balanced: 'balanced',
  Heavy: 'heavy',
} as const;
export type AuditorWorkloadLevel = typeof AuditorWorkloadLevels[keyof typeof AuditorWorkloadLevels];

export const AUDITOR_TRACKER_WORKLOAD_SEVERITY: Record<AuditorWorkloadLevel, DashboardTagSeverity> = {
  light: 'success',
  balanced: 'info',
  heavy: 'danger',
};

export const AUDITOR_TRACKER_MS_PER_DAY = 86_400_000;
export const AUDITOR_TRACKER_DATE_LOCALE = 'en-GB';
export const AUDITOR_TRACKER_DATE_FORMAT: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
export const AUDITOR_TRACKER_EMPTY_VALUE = '—';

/* ── Tag severities (keyed by each module's raw status / priority value) ─ */

export const TRACKER_PRIORITY_SEVERITY: Record<string, DashboardTagSeverity> = {
  critical: 'danger', high: 'danger', medium: 'warn', low: 'info',
  Critical: 'danger', High: 'danger', Medium: 'warn', Low: 'info',
};

export const TRACKER_TASK_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  open: 'secondary', in_progress: 'info', completed: 'success', overdue: 'danger',
};

export const TRACKER_RFI_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  pending: 'warn', 'under-review': 'info', overdue: 'danger', reopened: 'warn', completed: 'success',
};

export const TRACKER_FINDING_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  open: 'warn', 'in-progress': 'info', responded: 'info', verified: 'success',
  closed: 'success', overdue: 'danger', escalated: 'danger', rejected: 'secondary',
};

export const TRACKER_RECOMMENDATION_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  open: 'warn', 'in-progress': 'info', implemented: 'success', verified: 'success', closed: 'secondary',
};

export const TRACKER_SCOPE_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Not Started': 'secondary', Planned: 'secondary', 'In Progress': 'info', 'Pending Review': 'warn',
  Overdue: 'danger', Completed: 'success', Approved: 'success', Rejected: 'danger',
};

export const TRACKER_AUDIT_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'In Progress': 'info', Completed: 'success', Planned: 'secondary', Draft: 'secondary',
  'On Hold': 'warn', Cancelled: 'danger', Overdue: 'danger',
};

export const TRACKER_WORKING_PAPER_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  Draft: 'secondary', 'In Progress': 'info', Submitted: 'info', Returned: 'warn', Approved: 'success',
};

export const TRACKER_DEFAULT_SEVERITY: DashboardTagSeverity = 'secondary';

/** Status → tag severity table for each record type (keyed by the record's raw status). */
export const TRACKER_RECORD_STATUS_SEVERITY: Record<TrackerRecordType, Record<string, DashboardTagSeverity>> = {
  audit: TRACKER_AUDIT_STATUS_SEVERITY,
  scope: TRACKER_SCOPE_STATUS_SEVERITY,
  subscope: TRACKER_SCOPE_STATUS_SEVERITY,
  task: TRACKER_TASK_STATUS_SEVERITY,
  rfi: TRACKER_RFI_STATUS_SEVERITY,
  finding: TRACKER_FINDING_STATUS_SEVERITY,
  recommendation: TRACKER_RECOMMENDATION_STATUS_SEVERITY,
  'working-paper': TRACKER_WORKING_PAPER_STATUS_SEVERITY,
};

/** Task Aging bar colour thresholds (bucket start day). */
export const AUDITOR_TRACKER_TASK_AGING_THRESHOLDS = {
  Warning: 15,
  Danger: 31,
} as const;

/** Scope-job statuses shown in "Workload by Scope Job" — pending and completed jobs are left out. */
export const AUDITOR_TRACKER_ACTIVE_SCOPE_JOB_STATUSES: string[] = ['in_progress', 'overdue'];

export const TRACKER_SCOPE_JOB_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  in_progress: 'info', overdue: 'danger',
};

/** Workload-by-job completion bar thresholds (%). */
export const AUDITOR_TRACKER_PROGRESS_THRESHOLDS = {
  Good: 75,
  Fair: 40,
} as const;
