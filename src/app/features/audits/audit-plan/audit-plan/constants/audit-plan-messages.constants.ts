/* ── User-facing text for the audit-plan module ───────────────────────── */

import { DAYS_PER_MONTH, Frequencies, type Frequency } from './audit-plan.constants';

export const AUDIT_PLAN_TOAST_MESSAGES = {
  ValidationError: $localize`:@@audit.auditPlan.validationError:Please fix the highlighted fields.`,
  ValidationErrorTitle: $localize`:@@audit.auditPlan.validationErrorTitle:Validation Error`,
  Created: $localize`:@@audit.auditPlan.created:New audit plan has been successfully added.`,
  Updated: $localize`:@@audit.auditPlan.updated:Audit plan has been successfully updated.`,
} as const;

export const auditPlanActiveToggledMessage = (activate: boolean): string =>
  activate
    ? $localize`:@@audit.auditPlan.activatedSuccess:Audit plan has been successfully activated.`
    : $localize`:@@audit.auditPlan.deactivatedSuccess:Audit plan has been successfully deactivated.`;

export const auditPlanActiveConfirmDialog = (activate: boolean, planTitle: string) => ({
  title: activate
    ? $localize`:@@audit.auditPlan.confirmActivate:Confirm Activate`
    : $localize`:@@audit.auditPlan.confirmDeactivate:Confirm Deactivate`,

  message: activate
    ? $localize`:@@audit.auditPlan.confirmActivateMessage:Are you sure you want to activate "${planTitle}:planTitle:"?`
    : $localize`:@@audit.auditPlan.confirmDeactivateMessage:Are you sure you want to deactivate "${planTitle}:planTitle:"?`,

  confirmLabel: activate
    ? $localize`:@@audit.auditPlan.yesActivate:Yes, Activate`
    : $localize`:@@audit.auditPlan.yesDeactivate:Yes, Deactivate`,
});

/** Activate / deactivate tooltips & aria-labels on the list and grid. */
export const AUDIT_PLAN_ACTIVE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
} as const;

/** Create / Edit Audit Plan drawer copy, by mode. */
export const AUDIT_PLAN_FORM_HEADERS = {
  Create: {
    Title: $localize`:@@audit.auditPlan.createNewAuditPlan:Create New Audit Plan`,
    Subtitle: $localize`:@@audit.auditPlan.createSubtitle:Fill in the details to create a new audit plan.`,
    Submit: $localize`:@@audit.auditPlan.createPlan:Create Plan`,
  },
  Edit: {
    Title: $localize`:@@audit.auditPlan.editAuditPlan:Edit Audit Plan`,
    Subtitle: $localize`:@@audit.auditPlan.editSubtitle:Update the audit plan details below.`,
    Submit: $localize`:@@audit.auditPlan.saveChanges:Save Changes`,
  },
  /** Opened from Admin › Review › Plan Requests — Approve / Reject replace Submit. */
  Review: {
    Title: $localize`:@@audit.auditPlan.reviewAuditPlan:Review Audit Plan`,
    Subtitle: $localize`:@@audit.auditPlan.reviewSubtitle:Review the audit plan details and approve or reject.`,
    Submit: '',
  },
} as const;

export const AUDIT_PLAN_FORM_ERRORS = {
  CompanyRequired: $localize`:@@audit.auditPlan.companyRequired:Company is required.`,
  DivisionRequired: $localize`:@@audit.auditPlan.divisionRequired:Division is required.`,
  PlanNameRequired: $localize`:@@audit.auditPlan.planNameRequired:Plan name is required.`,
  FromRequired: $localize`:@@audit.auditPlan.fromRequired:From date is required.`,
  FromPastMonth: $localize`:@@audit.auditPlan.fromPastMonth:From month cannot be in the past.`,
  ToRequired: $localize`:@@audit.auditPlan.toRequired:To date is required.`,
  ToBeforeFrom: $localize`:@@audit.auditPlan.toBeforeFrom:To month must be on or after From month.`,
  NotOneYear: $localize`:@@audit.auditPlan.notOneYear:Time period must be exactly one year (12 months).`,
  LeadAuditorRequired: $localize`:@@audit.auditPlan.leadAuditorRequired:Lead auditor is required.`,
  ReportPreparerRequired: $localize`:@@audit.auditPlan.reportPreparerRequired:Preparer is required.`,
  ReportReviewerL1Required: $localize`:@@audit.auditPlan.reportReviewerL1Required:Level 1 reviewer is required.`,
  ReportReviewerL2Required: $localize`:@@audit.auditPlan.reportReviewerL2Required:Level 2 reviewer is required.`,
} as const;

export const maxCharactersMessage = (max: number): string => $localize`:@@audit.auditPlan.maxCharacters:Maximum ${max}:max: characters.`;

export const AUDIT_PLAN_FORM_PLACEHOLDERS = {
  Division: $localize`:@@common.division:Division`,
  CompanyFirst: $localize`:@@audit.auditPlan.selectCompanyFirst:Select a company first`,
  DivisionFirst: $localize`:@@audit.auditPlan.selectDivisionFirst:Select a division first`,
  SubDivisionOptional: $localize`:@@audit.auditPlan.subDivisionOptional:Sub-Division (optional)`,
  LeadAuditor: $localize`:@@audit.auditPlan.selectLeadAuditor:Select lead auditor`,
  ReportPreparer: $localize`:@@audit.auditPlan.selectPreparer:Select preparer`,
  ReportReviewerL1: $localize`:@@audit.auditPlan.selectReviewerL1:Select level 1 reviewer`,
  ReportReviewerL2: $localize`:@@audit.auditPlan.selectReviewerL2:Select level 2 reviewer`,
} as const;

export const AUDIT_PLAN_SUB_DIVISION_PLACEHOLDERS = {
  All: $localize`:@@audit.auditPlan.allSubDivisionsLower:All sub-divisions`,
  None: $localize`:@@audit.auditPlan.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

/** Shown in place of a sub-division name for a division-level lane. */
export const DIVISION_LEVEL_LABEL = $localize`:@@audit.auditPlan.divisionLevel:Division-level`;

/** Shown when a value (e.g. a date or sub-division) is missing. */
export const AUDIT_PLAN_EMPTY_VALUE = '—';

/** Fallback names for seed records missing one. */
export const AUDIT_PLAN_FALLBACK_NAMES = {
  Auditor: $localize`:@@audit.auditPlan.unassigned:Unassigned`,
  SubDivision: $localize`:@@common.subDivision:Sub-Division`,
} as const;

/* ── List page ────────────────────────────────────────────────────────── */

export const filterChipLabel = (prefix: string, count: number): string => $localize`:@@audit.auditPlan.filterChip:${prefix}:prefix:: ${count}:count:`;

export const AUDIT_PLAN_NO_RESULTS = $localize`:@@audit.auditPlan.noResults:No results`;

export const pageRangeLabel = (start: number, end: number, total: number): string =>
  $localize`:@@audit.auditPlan.pageRange:Showing ${start}:start:–${end}:end: of ${total}:total:`;

/** Plan name used when a plan has no scopes to name it after. */
export const orgDivisionLabel = (organization: string, division: string): string =>
  `${organization} — ${division}`;

/* ── Audit Plan page ──────────────────────────────────────────────────── */

export const AUDIT_PLAN_PLATFORM_LABEL = $localize`:@@audit.auditPlan.auditPlatform:Audit Platform`;

export const auditPlanHeaderLabel = (companyName: string): string =>
  companyName ? `${companyName} · ${AUDIT_PLAN_PLATFORM_LABEL}` : AUDIT_PLAN_PLATFORM_LABEL;

/** Sub-division filter option label for a division-level lane. */
export const divisionLaneOptionLabel = (name: string): string => $localize`:@@audit.auditPlan.divisionLaneOption:${name}:name: (Division)`;

/* ── Plan-view drawer ─────────────────────────────────────────────────── */

export const planDurationLabel = (days: number): string => {
  if (days < 1) {
    return $localize`:@@audit.auditPlan.lessThanOneDay:< 1 day`;
  }
  if (days === 1) {
    return $localize`:@@audit.auditPlan.oneDay:1 day`;
  }
  if (days < DAYS_PER_MONTH) {
    return $localize`:@@audit.auditPlan.daysCount:${days}:days: days`;
  }
  const months = Math.round(days / DAYS_PER_MONTH);
  return months === 1
    ? $localize`:@@audit.auditPlan.oneMonth:1 month`
    : $localize`:@@audit.auditPlan.monthsCount:${months}:months: months`;
};

/* ── Plan-view drawer: review mode (Admin › Review › Plan Requests) ───── */

export const AUDIT_PLAN_REVIEW_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.auditPlan.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.auditPlan.confirmApprovalMessage:Are you sure you want to approve this audit plan?`,
    confirmLabel: $localize`:@@audit.auditPlan.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.auditPlan.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.auditPlan.confirmRejectionMessage:Are you sure you want to reject this audit plan?`,
    confirmLabel: $localize`:@@audit.auditPlan.yesReject:Yes, Reject`,
  },
} as const;

export const AUDIT_PLAN_REVIEW_TOAST_MESSAGES = {
  Approved: $localize`:@@audit.auditPlan.planApproved:Audit plan has been approved.`,
  ApprovedTitle: $localize`:@@audit.auditPlan.planApprovedTitle:Plan Approved`,
  Rejected: $localize`:@@audit.auditPlan.planRejected:Audit plan has been rejected.`,
  RejectedTitle: $localize`:@@audit.auditPlan.planRejectedTitle:Plan Rejected`,
} as const;

/* ── Tooltips & run labels ────────────────────────────────────────────── */

export const NOT_SCHEDULED_SUFFIX = $localize`:@@audit.auditPlan.notScheduledSuffix: — not scheduled`;

export const notScheduledTooltip = (month: string): string => $localize`:@@audit.auditPlan.notScheduledTooltip:${month}:month: — not scheduled`;

/** Short run label: 'Wk' for weekly scopes, 'Run' otherwise. */
export const runShortLabel = (freq: Frequency): string => (freq === Frequencies.Weekly ? $localize`:@@audit.auditPlan.weekShort:Wk` : $localize`:@@audit.auditPlan.run:Run`);

/** Long run label: 'Week' for weekly scopes, 'Run' otherwise. */
export const runLongLabel = (freq: Frequency): string => freq === Frequencies.Weekly ? $localize`:@@audit.auditPlan.week:Week` : $localize`:@@audit.auditPlan.run:Run`;

/** Calendar chip run badge: 'W' for weekly scopes, 'R' otherwise. */
export const runBadgeLabel = (freq: Frequency): string => freq === Frequencies.Weekly ? $localize`:@@audit.auditPlan.weekBadge:W` : $localize`:@@audit.auditPlan.runBadge:R`;

/** Scope-detail tooltip body when a run has no jobs. */
const NO_JOBS_ASSIGNED = $localize`:@@audit.auditPlan.noJobsAssigned:No jobs assigned`;
export const NO_JOBS_ASSIGNED_HTML = '<i>No jobs assigned</i>';

/** Displayed job reference: `<scope code>-<JOB ID>`. */
export const jobRef = (scopeCode: string, jobId: string): string => `${scopeCode}-${jobId.toUpperCase()}`;

/** Month calendar: "Show less" / "+N more" toggle. */
export const CALENDAR_SHOW_LESS = $localize`:@@audit.auditPlan.showLess:Show less`;
export const calendarMoreLabel = (count: number): string => `+${count} more`;
