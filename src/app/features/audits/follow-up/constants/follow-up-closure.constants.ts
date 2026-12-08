/* ── Follow-up closure drawer: value sets, options, limits & copy ──────── */

import {
  FindingStatuses,
  PlanStatuses,
  type FindingStatus,
  type PlanStatus,
} from '../../audit-execution/findings/constants/findings.constants';

export const FollowupClosureOutcomes = {
  Remediated: 'remediated',
  Exceptions: 'exceptions',
  Superseded: 'superseded',
  Cancelled: 'cancelled',
} as const;
export type FollowupClosureOutcome = typeof FollowupClosureOutcomes[keyof typeof FollowupClosureOutcomes];

export interface FollowupClosureOutcomeOption {
  value: FollowupClosureOutcome;
  label: string;
  desc: string;
  icon: string;
}

export const FOLLOWUP_CLOSURE_OUTCOME_OPTIONS: FollowupClosureOutcomeOption[] = [
  {
    value: FollowupClosureOutcomes.Remediated,
    label: $localize`:@@audit.followUp.closure.outcome.remediated:Fully Remediated`,
    desc: $localize`:@@audit.followUp.closure.outcome.remediatedDesc:All actions completed and verified`,
    icon: 'pi-check-circle',
  },
  {
    value: FollowupClosureOutcomes.Exceptions,
    label: $localize`:@@audit.followUp.closure.outcome.exceptions:Closed with Exceptions`,
    desc: $localize`:@@audit.followUp.closure.outcome.exceptionsDesc:Open actions carried to another follow-up`,
    icon: 'pi-exclamation-triangle',
  },
  {
    value: FollowupClosureOutcomes.Superseded,
    label: $localize`:@@audit.followUp.closure.outcome.superseded:Superseded`,
    desc: $localize`:@@audit.followUp.closure.outcome.supersededDesc:Replaced by another follow-up`,
    icon: 'pi-replay',
  },
  {
    value: FollowupClosureOutcomes.Cancelled,
    label: $localize`:@@audit.followUp.closure.outcome.cancelled:Cancelled`,
    desc: $localize`:@@audit.followUp.closure.outcome.cancelledDesc:No longer applicable`,
    icon: 'pi-minus-circle',
  },
];

export const FOLLOWUP_CLOSURE_OUTCOME_LABELS: Record<FollowupClosureOutcome, string> =
  Object.fromEntries(FOLLOWUP_CLOSURE_OUTCOME_OPTIONS.map(o => [o.value, o.label])) as Record<FollowupClosureOutcome, string>;

/** Outcomes that record what was delivered: completion date, effectiveness and evidence are required. */
export const DELIVERED_CLOSURE_OUTCOMES: FollowupClosureOutcome[] = [
  FollowupClosureOutcomes.Remediated,
  FollowupClosureOutcomes.Exceptions,
];

/** Plan status the follow-up moves to for each outcome. */
export const FOLLOWUP_CLOSURE_RESULT_STATUS: Record<FollowupClosureOutcome, PlanStatus> = {
  [FollowupClosureOutcomes.Remediated]: PlanStatuses.Completed,
  [FollowupClosureOutcomes.Exceptions]: PlanStatuses.Completed,
  [FollowupClosureOutcomes.Superseded]: PlanStatuses.Completed,
  [FollowupClosureOutcomes.Cancelled]:  PlanStatuses.Cancelled,
};

export const FollowupEffectiveness = {
  Ineffective: 'ineffective',
  Partial: 'partially-effective',
  Effective: 'effective',
  Highly: 'highly-effective',
} as const;
export type FollowupEffectivenessRating = typeof FollowupEffectiveness[keyof typeof FollowupEffectiveness];

export const FOLLOWUP_EFFECTIVENESS_OPTIONS: { label: string; value: FollowupEffectivenessRating }[] = [
  { label: $localize`:@@audit.followUp.closure.effectiveness.ineffective:Ineffective`,        value: FollowupEffectiveness.Ineffective },
  { label: $localize`:@@audit.followUp.closure.effectiveness.partial:Partially effective`,    value: FollowupEffectiveness.Partial },
  { label: $localize`:@@audit.followUp.closure.effectiveness.effective:Effective`,            value: FollowupEffectiveness.Effective },
  { label: $localize`:@@audit.followUp.closure.effectiveness.highly:Highly effective`,        value: FollowupEffectiveness.Highly },
];

export const FOLLOWUP_CANCELLATION_REASON_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@audit.followUp.closure.cancel.findingClosed:Finding closed through another route`, value: 'finding-closed' },
  { label: $localize`:@@audit.followUp.closure.cancel.processRetired:Process retired or out of scope`,       value: 'process-retired' },
  { label: $localize`:@@audit.followUp.closure.cancel.duplicate:Duplicate follow-up`,                       value: 'duplicate' },
  { label: $localize`:@@audit.followUp.closure.cancel.management:Management decision`,                      value: 'management-decision' },
];

/** Follow-up statuses that can still be closed. */
export const CLOSABLE_PLAN_STATUSES: PlanStatus[] = [
  PlanStatuses.InProgress,
  PlanStatuses.OnHold,
];

/** Follow-ups that can receive carried-forward actions or replace the one being closed. */
export const OPEN_PLAN_STATUSES: PlanStatus[] = [
  PlanStatuses.Draft,
  PlanStatuses.InProgress,
  PlanStatuses.OnHold,
];

/** Finding statuses that count as resolved; anything else triggers the "finding still open" note. */
export const RESOLVED_FINDING_STATUSES: FindingStatus[] = [
  FindingStatuses.Verified,
  FindingStatuses.Closed,
];

/**
 * Order of the drawer's "Locate follow-up" org dropdowns. Each value is also
 * the matching field name on RichAuditFinding.
 */
export const FOLLOWUP_CLOSURE_ORG_LEVELS = ['company', 'division', 'subDivision'] as const;
export type FollowupClosureOrgLevel = typeof FOLLOWUP_CLOSURE_ORG_LEVELS[number];

export const FOLLOWUP_CLOSURE_LIMITS = {
  RemarksMax: 1000,
} as const;

export const FOLLOWUP_CLOSURE_DRAWER_WIDTH = '680px';

export const FOLLOWUP_CLOSURE_RESULT_TYPE = 'followup-closure' as const;

/* ── Copy ─────────────────────────────────────────────────────────────── */

export const FOLLOWUP_CLOSURE_PLACEHOLDERS = {
  Company: $localize`:@@audit.followUp.closure.placeholder.company:Select company`,
  SubDivisionFirst: $localize`:@@audit.followUp.closure.placeholder.subDivisionFirst:Select a sub-division first`,
  Finding: $localize`:@@audit.followUp.closure.placeholder.finding:Select finding`,
  FindingFirst: $localize`:@@audit.followUp.closure.placeholder.findingFirst:Select a finding first`,
  Followup: $localize`:@@audit.followUp.closure.placeholder.followup:Select follow-up`,
  OpenFollowup: $localize`:@@audit.followUp.closure.placeholder.openFollowup:Select an open follow-up`,
  Reason: $localize`:@@audit.followUp.closure.placeholder.reason:Select reason`,
  Date: $localize`:@@audit.followUp.closure.placeholder.date:Select date`,
  Remarks: $localize`:@@audit.followUp.closure.placeholder.remarks:Summarise what was delivered, what remains and why the follow-up can close…`,
} as const;

export const FOLLOWUP_CLOSURE_ERRORS = {
  Company: $localize`:@@audit.followUp.closure.error.company:Select a company.`,
  Division: $localize`:@@audit.followUp.closure.error.division:Select a division.`,
  SubDivision: $localize`:@@audit.followUp.closure.error.subDivision:Select a sub-division.`,
  Finding: $localize`:@@audit.followUp.closure.error.finding:Select the finding.`,
  Followup: $localize`:@@audit.followUp.closure.error.followup:Select the follow-up you want to close.`,
  ActualEnd: $localize`:@@audit.followUp.closure.error.actualEnd:Enter the date the actions were completed.`,
  Effectiveness: $localize`:@@audit.followUp.closure.error.effectiveness:Rate how effective the remediation was.`,
  CarryForward: $localize`:@@audit.followUp.closure.error.carryForward:Select the follow-up that takes over the open actions.`,
  SupersededBy: $localize`:@@audit.followUp.closure.error.supersededBy:Select the follow-up that replaces this one.`,
  Reason: $localize`:@@audit.followUp.closure.error.reason:Select why the follow-up is cancelled.`,
  Evidence: $localize`:@@audit.followUp.closure.error.evidence:Attach at least one evidence file.`,
  RemarksRequired: $localize`:@@audit.followUp.closure.error.remarksRequired:Closure remarks are required.`,
  RemarksMax: $localize`:@@audit.followUp.closure.error.remarksMax:Keep remarks under ${FOLLOWUP_CLOSURE_LIMITS.RemarksMax}:max: characters.`,
} as const;

export const FOLLOWUP_CLOSURE_TOAST = {
  Title: $localize`:@@audit.followUp.closure.toastTitle:Follow-up Closed`,
  detail: (id: string, outcome: string): string =>
    $localize`:@@audit.followUp.closure.toastDetail:${id}:id: was closed as ${outcome}:outcome:.`,
} as const;

export const followupMatchCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.followUp.closure.matchCountOne:1 open follow-up`
    : $localize`:@@audit.followUp.closure.matchCountMany:${count}:count: open follow-ups`;

export const followupFindingOpenNote = (findingId: string, status: string): string =>
  $localize`:@@audit.followUp.closure.findingOpenNote:Linked finding ${findingId}:id: is still ${status}:status:. Closing this follow-up does not close the finding.`;

export const followupOverdueLabel = (days: number): string =>
  $localize`:@@audit.followUp.closure.overdueDays:+${days}:days:d late`;

export const FOLLOWUP_CLOSURE_REVIEW_FIELD_LABELS: Record<string, string> = {
  outcome: $localize`:@@audit.followUp.closure.outcome:Closure Outcome`,
  actualEndDate: $localize`:@@audit.followUp.closure.actualEnd:Actual Completion`,
  effectiveness: $localize`:@@audit.followUp.closure.effectiveness:Remediation Effectiveness`,
  carriedForwardToId: $localize`:@@audit.followUp.closure.carryForward:Carry Open Actions To`,
  supersededById: $localize`:@@audit.followUp.closure.supersededBy:Superseded By`,
  cancellationReason: $localize`:@@audit.followUp.closure.cancelReason:Cancellation Reason`,
  remarks: $localize`:@@audit.followUp.closure.remarks:Closure Remarks`,
};

export const FOLLOWUP_SUB_DIVISION_FILTER_PLACEHOLDERS = {
  All: $localize`:@@audit.scope.allSubDivisions:All sub-divisions`,
  None: $localize`:@@audit.scope.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

export const followupApplyFiltersLabel = (count: number): string =>
  count > 0
    ? $localize`:@@audit.scope.applyFiltersCount:Apply filters (${count}:count:)`
    : $localize`:@@audit.scope.applyFilters:Apply filters`;

export const followupRepeatedFindingTitle = (previousId?: string | null): string =>
  previousId
    ? $localize`:@@audit.followUp.previousFindingTitle:Previous: ${previousId}:previousId: — click to open`
    : $localize`:@@audit.followUp.repeatedFinding:Repeated finding`;

export const followupCompletedCountLabel = (count: number): string =>
  $localize`:@@audit.followUp.completedCount:${count}:count: completed`;

export const PLAN_STATUS_OPTIONS: { label: string; value: PlanStatus }[] = [
  { label: $localize`:@@common.draft:Draft`, value: PlanStatuses.Draft },
  { label: $localize`:@@common.inProgress:In Progress`, value: PlanStatuses.InProgress },
  { label: $localize`:@@common.completed:Completed`, value: PlanStatuses.Completed },
  { label: $localize`:@@common.onHold:On Hold`, value: PlanStatuses.OnHold },
  { label: $localize`:@@common.cancelled:Cancelled`, value: PlanStatuses.Cancelled },
];

export const PLAN_STATUS_LABELS: Record<PlanStatus, string> = Object.fromEntries(
  PLAN_STATUS_OPTIONS.map(option => [option.value, option.label])
) as Record<PlanStatus, string>;

export const FOLLOWUP_RANGE_LABELS = {
  NoEntries: $localize`:@@audit.followUp.entriesRangeZero:Showing 0 of 0 entries`,
  NoPlans: $localize`:@@audit.followUp.plansRangeZero:Showing 0 of 0 plans`,
} as const;

export const followupEntriesRangeLabel = (start: number, end: number, total: number): string =>
  $localize`:@@audit.followUp.entriesRange:Showing ${start}:start: to ${end}:end: of ${total}:total: entries`;

export const followupPlansRangeLabel = (start: number, end: number, total: number): string =>
  $localize`:@@audit.followUp.plansRange:Showing ${start}:start: to ${end}:end: of ${total}:total: plans`;

export const FOLLOWUP_FILTER_CHIP_LABELS = {
  Severity: $localize`:@@common.severity:Severity`,
  Status: $localize`:@@common.status:Status`,
  SubDivision: $localize`:@@common.subDivision:Sub-Division`,
  Company: $localize`:@@common.company:Company`,
  Division: $localize`:@@common.division:Division`,
  DateRange: $localize`:@@audit.followUp.dateRange:Date range`,
} as const;

export const followupFilterChipLabel = (prefix: string, count: number): string =>
  $localize`:@@audit.followUp.filterChip:${prefix}:prefix:: ${count}:count:`;

export const followupOverdueDaysShortLabel = (days: number): string =>
  $localize`:@@audit.followUp.overdueDaysShort:${days}:days:d`;

export const FOLLOWUP_FIELD_LABELS = {
  title: $localize`:@@common.title:Title`,
  finding: $localize`:@@audit.followUp.finding:Finding`,
  recommendation: $localize`:@@audit.followUp.recommendation:Recommendation`,
  severity: $localize`:@@common.severity:Severity`,
  startDate: $localize`:@@common.startDate:Start Date`,
  endDate: $localize`:@@common.endDate:End Date`,
  ownerId: $localize`:@@audit.followUp.ownerResponsiblePerson:Owner / Responsible Person`,
  description: $localize`:@@common.description:Description`,
} as const;

export const FOLLOWUP_DRAWER_HEADERS = {
  Create: {
    Title: $localize`:@@audit.followUp.addFollowUp:Add Follow-up`,
    Subtitle: $localize`:@@audit.followUp.trackRemediationProgress:Track remediation progress for a finding`,
  },
  Edit: {
    Title: $localize`:@@audit.followUp.editFollowUp:Edit Follow-up`,
    Subtitle: $localize`:@@audit.followUp.updateFollowUpDetails:Update follow-up details`,
  },
  Review: {
    Title: $localize`:@@audit.followUp.reviewFollowUp:Review Follow-up Request`,
    Subtitle: $localize`:@@audit.followUp.reviewFollowUpSubtitle:Approve the follow-up (with any corrections) or reject it with comments`,
  },
} as const;

export const FOLLOWUP_SUBMIT_LABELS = {
  Create: $localize`:@@audit.followUp.addFollowUpUpper:ADD FOLLOW-UP`,
  Edit: $localize`:@@audit.followUp.updateFollowUp:UPDATE FOLLOW-UP`,
} as const;

export const followupDaysRemainingLabel = (days: number): string =>
  $localize`:@@audit.followUp.daysRemaining:${days}:days:d remaining`;

export const followupDaysOverdueLabel = (days: number): string =>
  $localize`:@@audit.followUp.daysOverdue:${days}:days:d overdue`;

export const followupDurationLabel = (days: number): string =>
  days === 1
    ? $localize`:@@audit.followUp.oneDay:${days}:days: day`
    : $localize`:@@audit.followUp.days:${days}:days: days`;