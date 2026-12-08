export const CLIENT_DASHBOARD_LABELS = {
  Division: $localize`:@@common.division:Division`,
  SubDivision: $localize`:@@common.subDivision:Sub-Division`,
  ViewAll: $localize`:@@common.viewAll:View all`,
  ExecutiveDashboard: $localize`:@@client.clientDashboard.executiveDashboard:Executive Dashboard`,
  MyAuditDashboard: $localize`:@@client.clientDashboard.myAuditDashboard:My Audit Dashboard`,
  OrganisationAuditOverview: $localize`:@@client.clientDashboard.organisationAuditOverview:Organisation-wide audit overview`,
  ItSecurityAssessment: $localize`:@@client.clientDashboard.itSecurityAssessment:IT Security Assessment`,
  TotalRfis: $localize`:@@client.clientDashboard.totalRfis:Total RFIs`,
  Open: $localize`:@@common.open:Open`,
  Overdue: $localize`:@@common.overdue:Overdue`,
  Pending: $localize`:@@common.pending:Pending`,
  UnderReview: $localize`:@@common.underReview:Under Review`,
  Reopened: $localize`:@@common.reopened:Reopened`,
  Completed: $localize`:@@common.completed:Completed`,
  AwaitingResponse: $localize`:@@client.clientDashboard.awaitingResponse:Awaiting response`,
  ActionRequired: $localize`:@@client.clientDashboard.actionRequired:Action required`,
  WithAuditor: $localize`:@@client.clientDashboard.withAuditor:With the auditor`,
  Accepted: $localize`:@@common.accepted:Accepted`,
  NeedsResubmission: $localize`:@@client.clientDashboard.needsResubmission:Needs resubmission`,
  ExcludingCompleted: $localize`:@@client.clientDashboard.excludingCompleted:Excl. completed`,
  Final: $localize`:@@common.final:Final`,
  Published: $localize`:@@audit.auditReport.published:Published`,
  Draft: $localize`:@@common.draft:Draft`,
  Scope: $localize`:@@common.scope:Scope`,
  Progress: $localize`:@@common.progress:Progress`,
  Status: $localize`:@@common.status:Status`,
  ScopeItems: $localize`:@@client.clientDashboard.scopeItems:scope items`,
  Divisions: $localize`:@@common.divisions:divisions`,
  SubDivisions: $localize`:@@common.subDivisions:sub-divisions`,
  TotalOpenRfis: $localize`:@@client.clientDashboard.totalOpenRfis:Total open RFIs`,
  PendingRfis: $localize`:@@client.clientDashboard.pendingRfis:Pending RFIs`,
  ScopesInProgress: $localize`:@@client.clientDashboard.scopesInProgress:Scopes in progress`,
  ReportsAvailable: $localize`:@@client.clientDashboard.reportsAvailable:Reports available`,
  MyOpenRfis: $localize`:@@client.clientDashboard.myOpenRfis:My open RFIs`,
  MyScopeProgress: $localize`:@@client.clientDashboard.myScopeProgress:My scope progress`,
  UnreadNotifications: $localize`:@@client.clientDashboard.unreadNotifications:Unread notifications`,
  AverageFourDays: $localize`:@@client.clientDashboard.averageFourDays:Avg. 4 days`,
  AtRisk: $localize`:@@common.atRisk:At risk`,
  FromAuditTeam: $localize`:@@client.clientDashboard.fromAuditTeam:From audit team`,
} as const;

export const CLIENT_DASHBOARD_RFI_STATUS_LABELS: Record<string, string> = {
  Pending: CLIENT_DASHBOARD_LABELS.Pending,
  Overdue: CLIENT_DASHBOARD_LABELS.Overdue,
  'Under Review': CLIENT_DASHBOARD_LABELS.UnderReview,
  Reopened: CLIENT_DASHBOARD_LABELS.Reopened,
  Completed: CLIENT_DASHBOARD_LABELS.Completed,
};

export const CLIENT_DASHBOARD_REPORT_STATUS_LABELS = {
  published: CLIENT_DASHBOARD_LABELS.Published,
  final: CLIENT_DASHBOARD_LABELS.Final,
} as const;

export const CLIENT_DASHBOARD_OVERVIEW_LABELS = {
  AllSubDivisions: $localize`:@@client.auditTeamChart.allSubDivisions:All sub-divisions`,
  ItSecurityAssessment: CLIENT_DASHBOARD_LABELS.ItSecurityAssessment,
  ViewAll: CLIENT_DASHBOARD_LABELS.ViewAll,
  Scheduled: $localize`:@@client.auditTeamChart.scheduled:scheduled`,
  Division: CLIENT_DASHBOARD_LABELS.Division,
  SubDivision: CLIENT_DASHBOARD_LABELS.SubDivision,
  Divisions: CLIENT_DASHBOARD_LABELS.Divisions,
  SubDivisions: CLIENT_DASHBOARD_LABELS.SubDivisions,
  AuditsByDivision: $localize`:@@client.auditTeamChart.auditsByDivision:Audits by division`,
  AuditsBySubDivision: $localize`:@@client.auditTeamChart.auditsBySubDivision:Audits by sub-division`,
  TotalEngagementsPerDivision: $localize`:@@client.auditTeamChart.totalEngagementsPerDivision:Total engagements per division`,
  TotalEngagementsPerSubDivision: $localize`:@@client.auditTeamChart.totalEngagementsPerSubDivision:Total engagements per sub-division`,
  NoDivisionAudits: $localize`:@@client.auditTeamChart.noDivisionAudits:No division-level audits`,
  NoSubDivisionAudits: $localize`:@@client.auditTeamChart.noSubDivisionAudits:No sub-division audits`,
  Engagements: $localize`:@@client.auditTeamChart.engagements:Engagements`,
  Unassigned: $localize`:@@common.unassigned:Unassigned`,
} as const;

export const CLIENT_DASHBOARD_RFI_LABELS = {
  Division: CLIENT_DASHBOARD_LABELS.Division,
  SubDivision: CLIENT_DASHBOARD_LABELS.SubDivision,
  Divisions: CLIENT_DASHBOARD_LABELS.Divisions,
  SubDivisions: CLIENT_DASHBOARD_LABELS.SubDivisions,
  AllOpenRfis: $localize`:@@client.clientDashboard.allOpenRfis:All open RFIs`,
  MyRfis: $localize`:@@client.clientDashboard.myRfis:My RFIs`,
  ViewAll: CLIENT_DASHBOARD_LABELS.ViewAll,
  TotalRfis: CLIENT_DASHBOARD_LABELS.TotalRfis,
  Open: CLIENT_DASHBOARD_LABELS.Open,
  Overdue: CLIENT_DASHBOARD_LABELS.Overdue,
  OpenVsOverdue: $localize`:@@client.clientDashboard.openVsOverdue:open vs overdue`,
  RfisByDivision: $localize`:@@client.clientDashboard.rfisByDivision:RFIs by division`,
  RfisBySubDivision: $localize`:@@client.clientDashboard.rfisBySubDivision:RFIs by sub-division`,
  NoDivisionLevelRfis: $localize`:@@client.clientDashboard.noDivisionLevelRfis:No division-level RFIs`,
  NoSubDivisionRfis: $localize`:@@client.clientDashboard.noSubDivisionRfis:No sub-division RFIs`,
} as const;

export const CLIENT_DASHBOARD_WEEKDAY_LABELS = {
  Sunday: $localize`:@@common.sunday:Sun`,
  Monday: $localize`:@@common.monday:Mon`,
  Tuesday: $localize`:@@common.tuesday:Tue`,
  Wednesday: $localize`:@@common.wednesday:Wed`,
  Thursday: $localize`:@@common.thursday:Thu`,
  Friday: $localize`:@@common.friday:Fri`,
  Saturday: $localize`:@@common.saturday:Sat`,
} as const;

export const CLIENT_DASHBOARD_SCOPE_LABELS = {
  MyScope: $localize`:@@client.clientDashboard.myScope:My scope`,
  Division: CLIENT_DASHBOARD_LABELS.Division,
  SubDivision: CLIENT_DASHBOARD_LABELS.SubDivision,
  Divisions: CLIENT_DASHBOARD_LABELS.Divisions,
  SubDivisions: CLIENT_DASHBOARD_LABELS.SubDivisions,
  ScopeSummary: $localize`:@@client.clientDashboard.scopeSummary:Scope summary — all`,
  ItSecurityAssessment: CLIENT_DASHBOARD_LABELS.ItSecurityAssessment,
  ScopeItems: CLIENT_DASHBOARD_LABELS.ScopeItems,
  Progress: CLIENT_DASHBOARD_LABELS.Progress,
  Scope: CLIENT_DASHBOARD_LABELS.Scope,
  Status: CLIENT_DASHBOARD_LABELS.Status,
  ViewAll: CLIENT_DASHBOARD_LABELS.ViewAll,
} as const;

export const CLIENT_DASHBOARD_SCOPE_STATUS_LABELS: Record<string, string> = {
  'On track': $localize`:@@common.onTrack:On track`,
  'In progress': $localize`:@@common.inProgress:In Progress`,
  'At risk': $localize`:@@common.atRisk:At risk`,
  Delayed: $localize`:@@common.delayed:Delayed`,
  Completed: $localize`:@@common.completed:Completed`,
  'Not started': $localize`:@@common.notStarted:Not Started`,
  Pending: $localize`:@@common.pending:Pending`,
  Overdue: $localize`:@@common.overdue:Overdue`,
  Planned: $localize`:@@common.planned:Planned`,
};

export const CLIENT_DASHBOARD_UPCOMING_AUDIT_STATUS_LABELS: Record<string, string> = {
  'In Progress': $localize`:@@common.inProgress:In Progress`,
  Planned: $localize`:@@common.planned:Planned`,
  Completed: $localize`:@@common.completed:Completed`,
  Overdue: $localize`:@@common.overdue:Overdue`,
};

export const clientDashboardOverdueCountLabel = (count: number): string => $localize`:@@client.clientDashboard.overdueCount:${count} overdue`;
export const clientDashboardCompletedPercentageLabel = (percentage: number): string => $localize`:@@client.clientDashboard.completedPercentage:${percentage}% complete`;
export const clientDashboardFinalCountLabel = (count: number): string => $localize`:@@client.clientDashboard.finalCount:${count} final`;
export const clientDashboardTopPreviewLabel = (top: number, total: number): string => $localize`:@@client.auditTeamChart.topPreview:top ${top} of ${total}`;
export const clientDashboardAuditsByDetailTitle = (unit: string): string => $localize`:@@client.auditTeamChart.auditsByDetailTitle:Audits by ${unit}`;
export const clientDashboardEngagementSummary = (count: number, unit: string, total: number): string => $localize`:@@client.auditTeamChart.engagementSummary:${count} ${unit} · ${total} engagements`;
export const clientDashboardLegendVisibilityLabel = (hidden: boolean, label: string): string => hidden ? $localize`:@@common.showItem:Show ${label}` : $localize`:@@common.hideItem:Hide ${label}`;
export const clientDashboardRfiDetailSubtitle = (count: number, units: string, breakdown: string): string => $localize`:@@client.clientDashboard.rfiDetailSubtitle:${count} ${units} · ${breakdown}`;
export const clientDashboardScopeSummaryTitle = (scopeSummary: string, units: string): string => $localize`:@@client.clientDashboard.scopeSummaryTitle:${scopeSummary} ${units}`;
export const clientDashboardMyScopeTitle = (myScope: string, assessment: string): string => $localize`:@@client.clientDashboard.myScopeTitle:${myScope} — ${assessment}`;
export const clientDashboardScopeItemsCountLabel = (count: number): string => $localize`:@@client.clientDashboard.scopeItemsCount:${count} scope items`;
