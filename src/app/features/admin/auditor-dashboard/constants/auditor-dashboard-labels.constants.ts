/* ── Tag severities, colours, display maps & mock data ────────────────────
 * Translated text ($localize) stays in the components; only the
 * non-translated mappings live here.
 */

import type { RfiStatus } from '@/app/features/audits/audit-execution/rfi/models/rfi-static-data.model';
import type { ObservationStatus } from '@/app/features/audits/audit-execution/observation/list/observation-list.component';
import { ScopeTaskPriorities, ScopeTaskStatuses } from '@/app/features/audits/audit-plan/scope-job/constants/scope-job.constants';
import { ScopeWorkflowStatuses } from '@/app/features/audits/audit-plan/scope/constants/scope.constants';
import { ExecutionRequestStatus } from '../../review/execution-requests/constants/execution-requests.constants';

export type DashboardTagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';
export const DASHBOARD_DEFAULT_SEVERITY: DashboardTagSeverity = 'secondary';

/* ── Chart colours ────────────────────────────────────────────────────── */

export const DASHBOARD_COLORS = {
  Red: '#ef4444',
  RedHover: '#dc2626',
  Amber: '#f59e0b',
  AmberHover: '#d97706',
  Green: '#22c55e',
  GreenHover: '#16a34a',
  Blue: '#3b82f6',
  BlueHover: '#2563eb',
  Slate: '#94a3b8',
  SlateHover: '#64748b',
  Gray: '#64748b',
  GrayHover: '#475569',
  Violet: '#8b5cf6',
  White: '#ffffff',
  BlueFill: 'rgba(59, 130, 246, 0.1)',
  HoverBand: 'rgba(148, 163, 184, 0.12)',
} as const;

/** Theme-aware (CSS variable) colours for inline-styled bars. */
export const DASHBOARD_THEME_COLORS = {
  Green: 'var(--p-green-500)',
  Blue: 'var(--p-blue-500)',
  Orange: 'var(--p-orange-500)',
} as const;

/** High / Medium / Low bar colours on the "by risk" charts. */
export const RISK_BAR_COLORS: string[] = [DASHBOARD_COLORS.Red, DASHBOARD_COLORS.Amber, DASHBOARD_COLORS.Green];

/** Fallbacks when a CSS theme variable can't be read (Chart.js needs real colours). */
export const DASHBOARD_THEME_FALLBACKS = {
  SurfaceCard: '#ffffff',
  SurfaceBorder: '#e2e8f0',
  Text: '#0f172a',
  TextSecondary: '#64748b',
} as const;

/* ── Tag severities ───────────────────────────────────────────────────── */

export const FINDING_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Draft': 'secondary', 'Submitted': 'info', 'Under Review': 'warn',
  'Approved': 'success', 'Rejected': 'danger', 'Sent to Client': 'info',
  'Management Response Received': 'success', 'Closed': 'secondary',
};

export const RISK_SEVERITY: Record<string, DashboardTagSeverity> = {
  Critical: 'danger', High: 'danger', Medium: 'warn', Low: 'success',
};

export const EVIDENCE_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Requested': 'info', 'Uploaded': 'info', 'Under Review': 'warn',
  'Rejected': 'danger', 'Accepted': 'success',
};

export const OBSERVATION_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Open': 'danger', 'Under Review': 'warn', 'Resolved': 'success',
};

export const COMMENT_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Pending': 'warn', 'In Progress': 'info', 'Resolved': 'success', 'Closed': 'secondary',
};

export const SCOPE_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Completed': 'success', 'In Progress': 'info', 'In Review': 'info',
  'Pending': 'secondary', 'Not Started': 'secondary', 'Overdue': 'danger',
};

export const PRIORITY_SEVERITY: Record<string, DashboardTagSeverity> = {
  High: 'danger', Medium: 'warn', Low: 'info',
};

export const WORKING_PAPER_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Draft': 'secondary', 'In Progress': 'info', 'Submitted': 'info',
  'Returned': 'warn', 'Approved': 'success',
};

export const REVIEWER_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Approved': 'success', 'Under Review': 'info', 'Pending': 'warn',
  'Returned': 'danger', '-': 'secondary',
};

export const RFI_LIST_STATUS_SEVERITY: Record<RfiStatus, DashboardTagSeverity> = {
  pending: 'info', 'under-review': 'success', overdue: 'danger', completed: 'secondary', reopened: 'warn'
};

export const AUDITOR_WORKING_PAPER_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  draft: 'secondary', in_progress: 'info', prepared: 'info', under_review: 'info',
  reviewed: 'info', approved: 'success', reopened: 'warn'
};

export const AUDITOR_WORKING_PAPER_REVIEWER_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  draft: 'secondary', in_progress: 'secondary', prepared: 'warn', under_review: 'info',
  reviewed: 'success', approved: 'success', reopened: 'danger'
};

export const APPROVAL_TYPE_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Evidence': 'info', 'Finding': 'danger', 'Observation': 'warn',
};

export const REVIEW_STATUS_SEVERITY: Record<string, DashboardTagSeverity> = {
  'Pending Review': 'info', 'Pending Approval': 'warn', 'Submitted': 'secondary',
};

/** Notification tone. */
export const NotificationTones = {
  Danger: 'danger',
  Warn: 'warn',
  Success: 'success',
  Info: 'info',
} as const;

export const NOTIFICATION_ICONS = {
  System: 'pi pi-bell',
  User: 'pi pi-user',
} as const;

/* ── Display labels (internal keys, also matched by the $localize switches) ─ */

/** RFI status → label on the "RFI List" table. */
export const RFI_LIST_STATUS_LABELS: Record<RfiStatus, string> = {
  pending: 'Pending Client',
  'under-review': 'Client Responded',
  overdue: 'Overdue',
  completed: 'Closed',
  reopened: 'Reopened',
};

/** Pending-approvals queue status → label on the Reviews tab. */
export const PENDING_STATUS_LABELS: Record<ExecutionRequestStatus, string> = {
  pending_review: 'Pending Review',
  pending_approval: 'Pending Approval',
  submitted: 'Submitted',
  approved: 'Approved',
  rejected: 'Rejected',
};

/**
 * Pending-approvals queue status → closest Observation review status, so a
 * card sourced from that queue can still be opened in the Observation
 * drawer. ObservationStatus has no 'rejected' value, so a rejected pending
 * item falls back to 'draft' — sent back for rework, the same treatment
 * already given to the (oddly-named) 'submitted' ExecutionRequestStatus.
 */
export const PENDING_TO_OBSERVATION_STATUS: Record<ExecutionRequestStatus, ObservationStatus> = {
  pending_review: 'submitted',
  pending_approval: 'reviewed',
  submitted: 'draft',
  approved: 'approved',
  rejected: 'draft',
};

/* ── Overview tab: deadline type icons ────────────────────────────────── */

export const DEADLINE_TYPE_CONFIG: Record<string, { icon: string; cls: string }> = {
  'Working Paper':   { icon: 'pi pi-file-edit',           cls: 'type--working-paper' },
  'RFI Response':    { icon: 'pi pi-reply',               cls: 'type--rfi' },
  'Scope Testing':   { icon: 'pi pi-check-circle',        cls: 'type--scope' },
  'Evidence':        { icon: 'pi pi-paperclip',           cls: 'type--evidence' },
  'Finding':         { icon: 'pi pi-exclamation-circle',  cls: 'type--finding' },
  'Fieldwork':       { icon: 'pi pi-pencil',              cls: 'type--fieldwork' },
  'Review Comment':  { icon: 'pi pi-comment',             cls: 'type--review' },
  'Risk Assessment': { icon: 'pi pi-shield',              cls: 'type--risk' },
  'Audit Report':    { icon: 'pi pi-file',                cls: 'type--audit-report' },
  'Checklist':       { icon: 'pi pi-list-check',          cls: 'type--checklist' },
  'Meeting':         { icon: 'pi pi-users',               cls: 'type--meeting' },
};
export const DEADLINE_TYPE_DEFAULT_CONFIG = { icon: 'pi pi-tag', cls: 'type--default' };

/* ── Mock data (no backing data model yet) ────────────────────────────── */

/** Task Status donut values (Not Started, In Progress, Completed, Overdue, Blocked). */
export const MOCK_TASK_STATUS_COUNTS = {
  NotStarted: 3,
  InProgress: 8,
  Completed: 15,
  Overdue: 2,
  Blocked: 1,
} as const;

/** "Scopes Completed" trend, weeks 1–4. */
export const MOCK_SCOPE_TREND_DATA: number[] = [1, 1, 2, 0];

/** Upcoming deadlines list on the Overview tab. */
export const MOCK_AUDITOR_DEADLINES = [
  { item: 'Submit Working Paper',         audit: 'Procurement',         dueDate: 'Today',    priority: 'High',   type: 'Working Paper' },
  { item: 'Respond to Review Comment',    audit: 'HR Audit',            dueDate: 'Tomorrow', priority: 'High',   type: 'Review Comment' },
  { item: 'Complete Scope Testing',       audit: 'IT Audit',            dueDate: '3 Jul',    priority: 'Medium', type: 'Scope Testing' },
  { item: 'Upload Evidence Files',        audit: 'Procurement',         dueDate: '5 Jul',    priority: 'Medium', type: 'Evidence' },
  { item: 'Submit RFI Response',          audit: 'Finance Audit',       dueDate: '7 Jul',    priority: 'Low',    type: 'RFI Response' },
  { item: 'Finalize Fieldwork Notes',     audit: 'Operations Audit',    dueDate: '8 Jul',    priority: 'Medium', type: 'Fieldwork' },
  { item: 'Raise Draft Finding',          audit: 'IT Audit',            dueDate: '9 Jul',    priority: 'High',   type: 'Finding' },
  { item: 'Review Sub-scope Checklist',   audit: 'HR Audit',            dueDate: '10 Jul',   priority: 'Medium', type: 'Checklist' },
  { item: 'Respond to Evidence Request',  audit: 'Finance Audit',       dueDate: '11 Jul',   priority: 'High',   type: 'Evidence' },
  { item: 'Submit Interim Audit Report',  audit: 'Procurement',         dueDate: '14 Jul',   priority: 'Low',    type: 'Audit Report' },
  { item: 'Complete Walkthrough Testing', audit: 'Inventory Audit',     dueDate: '15 Jul',   priority: 'High',   type: 'Scope Testing' },
  { item: 'Close Pending RFI',            audit: 'Compliance Audit',    dueDate: '16 Jul',   priority: 'Medium', type: 'RFI Response' },
  { item: 'Update Risk Assessment',       audit: 'Cybersecurity Audit', dueDate: '17 Jul',   priority: 'High',   type: 'Risk Assessment' },
  { item: 'Submit Scope Completion',      audit: 'Payroll Audit',       dueDate: '18 Jul',   priority: 'Medium', type: 'Scope Testing' },
  { item: 'Attend Exit Meeting',          audit: 'Warehouse Audit',     dueDate: '19 Jul',   priority: 'Low',    type: 'Meeting' },
];

export const AUDITOR_DASHBOARD_TAB_LABELS = {
  Overview: $localize`:@@admin.auditorDashboard.overview:Overview`,
  TeamOverview: $localize`:@@admin.auditorDashboard.teamOverview:Team Overview`,
  MyAuditsScopes: $localize`:@@admin.auditorDashboard.myAuditsScopes:My Audits & Scopes`,
  WorkingPapersRfis: $localize`:@@admin.auditorDashboard.workingPapersRfis:Working Papers & RFIs`,
  Execution: $localize`:@@admin.auditorDashboard.execution:Execution`,
  Reviews: $localize`:@@admin.auditorDashboard.reviews:Reviews`,
} as const;

export const AUDITOR_EXECUTION_LABELS = {
  High: $localize`:@@common.high:High`,
  Medium: $localize`:@@common.medium:Medium`,
  Low: $localize`:@@common.low:Low`,

  Draft: $localize`:@@common.draft:Draft`,
  Submitted: $localize`:@@common.submitted:Submitted`,
  UnderReview: $localize`:@@common.underReview:Under Review`,
  Approved: $localize`:@@common.approved:Approved`,
  Closed: $localize`:@@common.closed:Closed`,
  Repeated: $localize`:@@common.repeated:Repeated`,
  Critical: $localize`:@@common.critical:Critical`,

  Requested: $localize`:@@common.requested:Requested`,
  Uploaded: $localize`:@@common.uploaded:Uploaded`,
  Accepted: $localize`:@@common.accepted:Accepted`,
  Rejected: $localize`:@@common.rejected:Rejected`,

  Open: $localize`:@@common.open:Open`,
  Resolved: $localize`:@@common.resolved:Resolved`,

  Findings: $localize`:@@admin.auditorExecution.findings:Findings`,
  Evidences: $localize`:@@admin.auditorExecution.evidences:Evidences`,
  Observations: $localize`:@@admin.auditorExecution.observations:Observations`,

  DraftFindings: $localize`:@@admin.auditorExecution.draftFindings:Draft Findings`,
  HighRiskFindings: $localize`:@@admin.auditorExecution.highRiskFindings:High Risk Findings`,
  RepeatedFindings: $localize`:@@admin.auditorExecution.repeatedFindings:Repeated Findings`,
  TotalObservations: $localize`:@@admin.auditorExecution.totalObservations:Total Observations`,
  HighRisk: $localize`:@@common.highRisk:High Risk`,
  MediumRisk: $localize`:@@common.mediumRisk:Medium Risk`,
  TotalEvidences: $localize`:@@admin.auditorExecution.totalEvidences:Total Evidences`,
} as const;

export const AUDITOR_TASK_PRIORITY_LABELS = {
  [ScopeTaskPriorities.Low]: $localize`:@@common.low:Low`,
  [ScopeTaskPriorities.Medium]: $localize`:@@common.medium:Medium`,
  [ScopeTaskPriorities.High]: $localize`:@@common.high:High`,
  [ScopeTaskPriorities.Critical]: $localize`:@@common.critical:Critical`,
} as const;

export const AUDITOR_TASK_STATUS_LABELS = {
  [ScopeTaskStatuses.Open]: $localize`:@@common.open:Open`,
  [ScopeTaskStatuses.InProgress]: $localize`:@@common.inProgress:In Progress`,
  [ScopeTaskStatuses.Completed]: $localize`:@@common.completed:Completed`,
  [ScopeTaskStatuses.Overdue]: $localize`:@@common.overdue:Overdue`,
} as const;

export const AUDITOR_SCOPE_STATUS_LABELS = {
  [ScopeWorkflowStatuses.NotStarted]: $localize`:@@common.notStarted:Not Started`,
  [ScopeWorkflowStatuses.InProgress]: $localize`:@@common.inProgress:In Progress`,
  [ScopeWorkflowStatuses.Completed]: $localize`:@@common.completed:Completed`,
  [ScopeWorkflowStatuses.PendingReview]: $localize`:@@common.pendingReview:Pending Review`,
  [ScopeWorkflowStatuses.Overdue]: $localize`:@@common.overdue:Overdue`,
} as const;

export const AUDITOR_AUDIT_STATUS_LABELS = {
  draft: $localize`:@@common.draft:Draft`,
  in_progress: $localize`:@@common.inProgress:In Progress`,
  completed: $localize`:@@common.completed:Completed`,
} as const;

export const AUDITOR_TASK_DUE_DATE_LABELS = {
  Today: $localize`:@@common.today:Today`,
  Tomorrow: $localize`:@@common.tomorrow:Tomorrow`,
} as const;

export const AUDITOR_MY_AUDITS_SCOPES_LABELS = {
  All: $localize`:@@common.all:All`,
  DueToday: $localize`:@@common.dueToday:Due Today`,
  HighPriority: $localize`:@@common.highPriority:High Priority`,
  Overdue: $localize`:@@common.overdue:Overdue`,
  Completed: $localize`:@@common.completed:Completed`,
  InProgress: $localize`:@@common.inProgress:In Progress`,
  Pending: $localize`:@@common.pending:Pending`,
  NotStarted: $localize`:@@common.notStarted:Not Started`,
  TotalScopes: $localize`:@@admin.auditorMyAuditsScopes.totalScopes:Total Scopes`,
  OverdueScopes: $localize`:@@admin.auditorMyAuditsScopes.overdueScopes:Overdue Scopes`,
  Week1: $localize`:@@admin.auditorMyAuditsScopes.week1:Week 1`,
  Week2: $localize`:@@admin.auditorMyAuditsScopes.week2:Week 2`,
  Week3: $localize`:@@admin.auditorMyAuditsScopes.week3:Week 3`,
  Week4: $localize`:@@admin.auditorMyAuditsScopes.week4:Week 4`,
  ScopesCompleted: $localize`:@@admin.auditorMyAuditsScopes.scopesCompleted:Scopes Completed`,
} as const;

export const AUDITOR_OVERVIEW_LABELS = {
  MyActiveAudits: $localize`:@@admin.auditorOverview.myActiveAudits:My Active Audits`,
  ActiveAudits: $localize`:@@admin.auditorOverview.activeAudits:Active Audits`,
  AssignedScopes: $localize`:@@admin.auditorOverview.assignedScopes:Assigned Scopes`,
  AssignedSubScopes: $localize`:@@admin.auditorOverview.assignedSubScopes:Assigned Sub-scopes`,
  SubScopes: $localize`:@@admin.auditorOverview.subScopes:Sub-scopes`,
  OpenTasks: $localize`:@@admin.auditorOverview.openTasks:Open Tasks`,
  TasksDueToday: $localize`:@@admin.auditorOverview.tasksDueToday:Tasks Due Today`,
  OverdueTasks: $localize`:@@admin.auditorOverview.overdueTasks:Overdue Tasks`,
  PendingRfiResponses: $localize`:@@admin.auditorOverview.pendingRfiResponses:Pending RFI Responses`,
  PendingRfis: $localize`:@@admin.auditorOverview.pendingRfis:Pending RFIs`,
  OpenFindings: $localize`:@@admin.auditorOverview.openFindings:Open Findings`,
  RepeatedFindings: $localize`:@@admin.auditorOverview.repeatedFindings:Repeated Findings`,
  WorkingPapersPending: $localize`:@@admin.auditorOverview.workingPapersPending:Working Papers Pending`,
  OpenAssignedAudit: $localize`:@@admin.auditorOverview.openAssignedAudit:Open Assigned Audit`,
  RaiseFinding: $localize`:@@admin.auditorOverview.raiseFinding:Raise Finding`,
  SendRfi: $localize`:@@admin.auditorOverview.sendRfi:Send RFI`,
  UploadWorkingPaper: $localize`:@@admin.auditorOverview.uploadWorkingPaper:Upload Working Paper`,
} as const;

export const AUDITOR_OVERVIEW_TIME_LABELS = {
  JustNow: $localize`:@@common.justNow:Just now`,
  Yesterday: $localize`:@@common.yesterday:Yesterday`,
} as const;

export const AUDITOR_TASK_STATUS_LEGEND_LABELS = {
  NotStarted: $localize`:@@common.notStarted:Not Started`,
  InProgress: $localize`:@@common.inProgress:In Progress`,
  Completed: $localize`:@@common.completed:Completed`,
  Overdue: $localize`:@@common.overdue:Overdue`,
  Blocked: $localize`:@@common.blocked:Blocked`,
} as const;

export const AUDITOR_DEADLINE_TYPE_LABELS: Record<string, string> = {
  'Working Paper': $localize`:@@admin.auditorOverview.deadlineTypeWorkingPaper:Working Paper`,
  'RFI Response': $localize`:@@admin.auditorOverview.deadlineTypeRfiResponse:RFI Response`,
  'Scope Testing': $localize`:@@admin.auditorOverview.deadlineTypeScopeTesting:Scope Testing`,
  'Evidence': $localize`:@@common.evidence:Evidence`,
  'Finding': $localize`:@@common.finding:Finding`,
  'Fieldwork': $localize`:@@admin.auditorOverview.deadlineTypeFieldwork:Fieldwork`,
  'Review Comment': $localize`:@@admin.auditorOverview.deadlineTypeReviewComment:Review Comment`,
  'Risk Assessment': $localize`:@@admin.auditorOverview.deadlineTypeRiskAssessment:Risk Assessment`,
  'Audit Report': $localize`:@@admin.auditorOverview.deadlineTypeAuditReport:Audit Report`,
  'Checklist': $localize`:@@admin.auditorOverview.deadlineTypeChecklist:Checklist`,
  'Meeting': $localize`:@@common.meeting:Meeting`,
};

export const AUDITOR_DEADLINE_PRIORITY_LABELS: Record<string, string> = {
  High: $localize`:@@common.high:High`,
  Medium: $localize`:@@common.medium:Medium`,
  Low: $localize`:@@common.low:Low`,
};

export const AUDITOR_DEADLINE_DUE_DATE_LABELS: Record<string, string> = {
  Today: $localize`:@@common.today:Today`,
  Tomorrow: $localize`:@@common.tomorrow:Tomorrow`,
};

/* ── Auditor Reviews ──────────────────────────────────────────────────── */
export const AUDITOR_REVIEWS_LABELS = {
  TotalPendingReviews: $localize`:@@admin.auditorReviews.totalPendingReviews:Total Pending Reviews`,
  FindingsReviews: $localize`:@@admin.auditorReviews.findingsReviews:Findings Reviews`,
  ObservationReviews: $localize`:@@admin.auditorReviews.observationReviews:Observation Reviews`,
  EvidenceReviews: $localize`:@@admin.auditorReviews.evidenceReviews:Evidence Reviews`,
  Reviews: $localize`:@@admin.auditorReviews.reviews:Reviews`,
} as const;

export const AUDITOR_REVIEW_TYPE_LABELS: Record<string, string> = {
  Finding: $localize`:@@common.finding:Finding`,
  Observation: $localize`:@@common.observation:Observation`,
  Evidence: $localize`:@@common.evidence:Evidence`,
};

export const AUDITOR_REVIEW_STATUS_LABELS: Record<string, string> = {
  'Pending Review': $localize`:@@common.pendingReview:Pending Review`,
  'Pending Approval': $localize`:@@common.pendingApproval:Pending Approval`,
  Submitted: $localize`:@@common.submitted:Submitted`,
  Approved: $localize`:@@common.approved:Approved`,
  Rejected: $localize`:@@common.rejected:Rejected`,
};

export const AUDITOR_TEAM_OVERVIEW_LABELS = {
  Open: $localize`:@@common.open:Open`,
  InProgress: $localize`:@@common.inProgress:In Progress`,
  Completed: $localize`:@@common.completed:Completed`,
  Overdue: $localize`:@@common.overdue:Overdue`,
  DueToday: $localize`:@@common.dueToday:Due Today`,
  RfisRaised: $localize`:@@admin.auditorTeamOverview.rfisRaised:RFIs Raised`,
  ResponsesReceived: $localize`:@@admin.auditorTeamOverview.responsesReceived:Responses Received`,
  ResponsesUnderReview: $localize`:@@admin.auditorTeamOverview.responsesUnderReview:Responses Under Review`,
  ResponsesAccepted: $localize`:@@admin.auditorTeamOverview.responsesAccepted:Responses Accepted`,
} as const;

/* ── Auditor Working Papers & RFIs ────────────────────────────────────── */
export const AUDITOR_WORKING_PAPERS_RFIS_LABELS = {
  TotalWorkingPapers: $localize`:@@admin.auditorWorkingPapersRfis.totalWorkingPapers:Total Working Papers`,
  RfisSent: $localize`:@@admin.auditorWorkingPapersRfis.rfisSent:RFIs Sent`,
  RfisResponded: $localize`:@@admin.auditorWorkingPapersRfis.rfisResponded:RFIs Responded`,
  PendingResponses: $localize`:@@admin.auditorWorkingPapersRfis.pendingResponses:Pending Responses`,
  OverdueRfis: $localize`:@@admin.auditorWorkingPapersRfis.overdueRfis:Overdue RFIs`,
  ReopenedRfis: $localize`:@@admin.auditorWorkingPapersRfis.reopenedRfis:Reopened RFIs`,
  ClosedRfis: $localize`:@@admin.auditorWorkingPapersRfis.closedRfis:Closed RFIs`,
} as const;

export const AUDITOR_WORKING_PAPER_STATUS_LABELS: Record<string, string> = {
  Draft: $localize`:@@common.draft:Draft`,
  'In Progress': $localize`:@@common.inProgress:In Progress`,
  Submitted: $localize`:@@common.submitted:Submitted`,
  Returned: $localize`:@@common.returned:Returned`,
  Approved: $localize`:@@common.approved:Approved`,
};

export const AUDITOR_REVIEWER_STATUS_LABELS: Record<string, string> = {
  Approved: $localize`:@@common.approved:Approved`,
  'Under Review': $localize`:@@common.underReview:Under Review`,
  Pending: $localize`:@@common.pending:Pending`,
  Returned: $localize`:@@common.returned:Returned`,
};

export const AUDITOR_RFI_STATUS_LABELS: Record<RfiStatus, string> = {
  pending: $localize`:@@admin.auditorWorkingPapersRfis.pendingClient:Pending Client`,
  'under-review': $localize`:@@admin.auditorWorkingPapersRfis.clientResponded:Client Responded`,
  overdue: $localize`:@@common.overdue:Overdue`,
  completed: $localize`:@@common.closed:Closed`,
  reopened: $localize`:@@common.reopened:Reopened`,
};

export const AUDITOR_RFI_RESPONSE_LABELS = {
  Responded: $localize`:@@common.responded:Responded`,
  Pending: $localize`:@@common.pending:Pending`,
  Overdue: $localize`:@@common.overdue:Overdue`,
  Reopened: $localize`:@@common.reopened:Reopened`,
  Closed: $localize`:@@common.closed:Closed`,
} as const;
