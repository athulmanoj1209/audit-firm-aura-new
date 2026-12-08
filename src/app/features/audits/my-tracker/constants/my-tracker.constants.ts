import type { PlanStatus } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { PlanStatuses } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';

/* ── Tabs ─────────────────────────────────────────────────────────────── */

export const TrackerTabs = {
  Findings: 'findings',
  FollowUps: 'follow-ups',
} as const;
export type TrackerTab = typeof TrackerTabs[keyof typeof TrackerTabs];

export const TRACKER_DEFAULT_TAB: TrackerTab = TrackerTabs.Findings;

/* ── Views (quick filters shared by both tabs) ────────────────────────── */

export const TrackerViews = {
  Active: 'active',
  Overdue: 'overdue',
  DueSoon: 'due-soon',
  Closed: 'closed',
  All: 'all',
} as const;
export type TrackerView = typeof TrackerViews[keyof typeof TrackerViews];

/** Default view: only items still waiting on the responsible person. */
export const TRACKER_DEFAULT_VIEW: TrackerView = TrackerViews.Active;

export const TRACKER_VIEW_OPTIONS: { value: TrackerView; label: string }[] = [
  { value: TrackerViews.Active,  label: $localize`:@@tracker.view.active:Active` },
  { value: TrackerViews.Overdue, label: $localize`:@@tracker.view.overdue:Overdue` },
  { value: TrackerViews.DueSoon, label: $localize`:@@tracker.view.dueSoon:Due soon` },
  { value: TrackerViews.Closed,  label: $localize`:@@tracker.view.closed:Closed` },
  { value: TrackerViews.All,     label: $localize`:@@tracker.view.all:All` },
];

/* ── List / grid layout ───────────────────────────────────────────────── */

export const TrackerLayouts = {
  List: 'list',
  Grid: 'grid',
} as const;
export type TrackerLayout = typeof TrackerLayouts[keyof typeof TrackerLayouts];

/** Same default as the Follow-up page. */
export const TRACKER_DEFAULT_LAYOUT: TrackerLayout = TrackerLayouts.Grid;

/* ── Filter popover ───────────────────────────────────────────────────── */

export const TrackerFilterKeys = {
  Severities: 'severities',
  Statuses: 'statuses',
  Companies: 'companies',
  Divisions: 'divisions',
  SubDivisions: 'subDivisions',
  DateRange: 'dateRange',
} as const;
export type TrackerFilterKey = typeof TrackerFilterKeys[keyof typeof TrackerFilterKeys];

export const TRACKER_FILTER_LABELS: Record<TrackerFilterKey, string> = {
  [TrackerFilterKeys.Severities]:   $localize`:@@common.severity:Severity`,
  [TrackerFilterKeys.Statuses]:     $localize`:@@common.status:Status`,
  [TrackerFilterKeys.Companies]:    $localize`:@@common.company:Company`,
  [TrackerFilterKeys.Divisions]:    $localize`:@@common.division:Division`,
  [TrackerFilterKeys.SubDivisions]: $localize`:@@common.subDivision:Sub-Division`,
  [TrackerFilterKeys.DateRange]:    $localize`:@@audit.followUp.dateRange:Date range`,
};

/** One removable chip under the filter bar. */
export interface TrackerFilterChip {
  key: TrackerFilterKey;
  label: string;
}

export function trackerFilterChipLabel(key: TrackerFilterKey, count: number): string {
  return $localize`:@@audit.followUp.filterChip:${TRACKER_FILTER_LABELS[key]}:prefix:: ${count}:count:`;
}

export function trackerApplyFiltersLabel(count: number): string {
  return count > 0
    ? $localize`:@@audit.scope.applyFiltersCount:Apply filters (${count}:count:)`
    : $localize`:@@audit.scope.applyFilters:Apply filters`;
}

/* ── URL query params ─────────────────────────────────────────────────── */

export const TRACKER_QUERY_PARAMS = {
  Tab: 'tab',
  View: 'view',
} as const;

export const TRACKER_ROUTE = '/audits/my-tracker';

/* ── Thresholds / paging ──────────────────────────────────────────────── */

/** An open item due within this many days counts as "Due soon". */
export const TRACKER_DUE_SOON_DAYS = 7;

export const TRACKER_PAGE_SIZE = 10;
export const TRACKER_PAGE_SIZE_OPTIONS: number[] = [10, 25, 50];

export const TRACKER_DRAWER_WIDTH = '720px';

/* ── Follow-up status labels / closed set ─────────────────────────────── */

export const TRACKER_PLAN_STATUS_LABELS: Record<PlanStatus, string> = {
  [PlanStatuses.Draft]:      $localize`:@@common.draft:Draft`,
  [PlanStatuses.InProgress]: $localize`:@@common.inProgress:In Progress`,
  [PlanStatuses.Completed]:  $localize`:@@common.completed:Completed`,
  [PlanStatuses.OnHold]:     $localize`:@@common.onHold:On Hold`,
  [PlanStatuses.Cancelled]:  $localize`:@@common.cancelled:Cancelled`,
};

export const TRACKER_PLAN_STATUS_OPTIONS: { label: string; value: PlanStatus }[] =
  (Object.keys(TRACKER_PLAN_STATUS_LABELS) as PlanStatus[])
    .map(value => ({ value, label: TRACKER_PLAN_STATUS_LABELS[value] }));

/** Follow-up statuses with no further action pending. */
export const CLOSED_PLAN_STATUSES: PlanStatus[] = [PlanStatuses.Completed, PlanStatuses.Cancelled];

/* ── Mock-only sample identity ────────────────────────────────────────────
 * The mock datasets don't contain the logged-in user, so when nothing in them
 * is assigned to that user the service falls back to this sample owner and
 * the page shows a "sample data" banner. The findings and follow-up mocks use
 * different people, hence one id per dataset. Delete together with the mock
 * branch in MyTrackerService once the API is wired.
 */
export const TRACKER_SAMPLE_OWNER = {
  /** Sarah Mitchell in audit-finding-data.ts MOCK_FINDINGS. */
  findingOwnerId: 'USER#123',
  /** Sarah Johnson in audit-finding.service.ts MOCK_PLANS. */
  followUpOwnerId: 'u1',
} as const;

/* ── Copy ─────────────────────────────────────────────────────────────── */

export const TRACKER_LABELS = {
  OpenFindings:      $localize`:@@tracker.card.openFindings:My open findings`,
  OverdueFindings:   $localize`:@@tracker.card.overdueFindings:Overdue findings`,
  ActiveFollowUps:   $localize`:@@tracker.card.activeFollowUps:My active follow-ups`,
  OverdueFollowUps:  $localize`:@@tracker.card.overdueFollowUps:Overdue follow-ups`,
  FindingsEntity:    $localize`:@@tracker.entity.findings:findings`,
  FollowUpsEntity:   $localize`:@@tracker.entity.followUps:follow-ups`,
} as const;

/** "3d overdue" / "Due today" / "Due in 4d" hint under a due date. */
export function trackerDueHint(daysToDue: number, isClosed: boolean): string {
  if (isClosed) return '';
  if (daysToDue < 0) return $localize`:@@tracker.due.overdue:${-daysToDue}:days:d overdue`;
  if (daysToDue === 0) return $localize`:@@tracker.due.today:Due today`;
  return $localize`:@@tracker.due.inDays:Due in ${daysToDue}:days:d`;
}
