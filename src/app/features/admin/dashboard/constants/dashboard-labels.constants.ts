import { DashboardRiskLevels } from './dashboard.constants';

/** Non-translated dashboard labels, colors, and display maps. */
export const DASHBOARD_RISK_COLORS = {
  Critical: '#dc2626',
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#22c55e',
} as const;

export const DASHBOARD_RFI_STATUS_COLORS = {
  pending: '#3b82f6',
  overdue: '#ef4444',
  'under-review': '#64748b',
  completed: '#22c55e',
  reopened: '#dc2626',
} as const;

export const DASHBOARD_THEME_FALLBACK_COLORS = {
  SurfaceCard: '#ffffff',
  SurfaceBorder: '#e2e8f0',
  Text: '#0f172a',
  TextSecondary: '#64748b',
  Empty: '#94a3b8',
} as const;

const RISK_LEVEL_LABELS = {
  Critical: $localize`:@@common.critical:Critical`,
  High: $localize`:@@common.high:High`,
  Medium: $localize`:@@common.medium:Medium`,
  Low: $localize`:@@common.low:Low`,
} as const;

export const DASHBOARD_RISK_LEVEL_LABELS: Record<string, string> = {
  // DashboardRiskLevels values: Critical / High / Medium / Low
  [DashboardRiskLevels.Critical]: RISK_LEVEL_LABELS.Critical,
  [DashboardRiskLevels.High]: RISK_LEVEL_LABELS.High,
  [DashboardRiskLevels.Medium]: RISK_LEVEL_LABELS.Medium,
  [DashboardRiskLevels.Low]: RISK_LEVEL_LABELS.Low,
  // Aging finding severityClass values
  critical: RISK_LEVEL_LABELS.Critical,
  high: RISK_LEVEL_LABELS.High,
  medium: RISK_LEVEL_LABELS.Medium,
  low: RISK_LEVEL_LABELS.Low,
};

export const DASHBOARD_FINDING_STATUS_LABELS: Record<string, string> = {
  open: $localize`:@@dashboard.agingDetail.statusOpen:Open`,
  'in-progress': $localize`:@@dashboard.agingDetail.statusInProgress:In Progress`,
  responded: $localize`:@@dashboard.agingDetail.statusResponded:Responded`,
  verified: $localize`:@@dashboard.agingDetail.statusVerified:Verified`,
  closed: $localize`:@@dashboard.agingDetail.statusClosed:Closed`,
  escalated: $localize`:@@dashboard.agingDetail.statusEscalated:Escalated`,
  overdue: $localize`:@@dashboard.agingDetail.statusOverdue:Overdue`,
  rejected: $localize`:@@dashboard.agingDetail.statusRejected:Rejected`,
};

export const DASHBOARD_SUB_DIVISION_DETAIL_LABELS = {
  Division: $localize`:@@common.division:Division`,
  SubDivision: $localize`:@@common.subDivision:Sub-Division`,
  PreviousDivision: $localize`:@@dashboard.auditsBySubDivision.previousDivisionAriaLabel:Previous division`,
  PreviousSubDivision: $localize`:@@dashboard.auditsBySubDivision.previousSubDivisionAriaLabel:Previous sub-division`,
  NextDivision: $localize`:@@dashboard.auditsBySubDivision.nextDivisionAriaLabel:Next division`,
  NextSubDivision: $localize`:@@dashboard.auditsBySubDivision.nextSubDivisionAriaLabel:Next sub-division`,
  FilterDivision: $localize`:@@dashboard.auditsBySubDivision.filterDivisionPlaceholder:Filter companies in this division`,
  FilterSubDivision: $localize`:@@dashboard.auditsBySubDivision.filterSubDivisionPlaceholder:Filter companies in this sub-division`,
  TabTitleDivision: $localize`:@@dashboard.auditsBySubDivision.tabTitleDivision:Division`,
} as const;

export const DASHBOARD_COMPLIANCE_STATUS_LABELS: Record<string, string> = {
  Mapped: $localize`:@@dashboard.complianceDrawer.statusMapped:Mapped`,
  Partial: $localize`:@@dashboard.complianceDrawer.statusPartial:Partial`,
  'Not Mapped': $localize`:@@dashboard.complianceDrawer.statusNotMapped:Not Mapped`,
};

export const DASHBOARD_RFI_DETAIL_STATUS_LABELS: Record<string, string> = {
  Open: $localize`:@@common.open:Open`,
  Overdue: $localize`:@@common.overdue:Overdue`,
  Escalated: $localize`:@@common.escalated:Escalated`,
  Closed: $localize`:@@common.closed:Closed`,
};

export const DASHBOARD_PRIORITY_LABELS: Record<string, string> = {
  High: $localize`:@@common.high:High`,
  Medium: $localize`:@@common.medium:Medium`,
  Low: $localize`:@@common.low:Low`,
};

export const DASHBOARD_RFI_SLA_LABELS: Record<string, string> = {
  Breach: $localize`:@@dashboard.rfiDrawer.slaBreach:Breach`,
  Met: $localize`:@@dashboard.rfiDrawer.slaMet:Met`,
};

export const DASHBOARD_SLA_LABELS = {
  CompliancePercent: $localize`:@@dashboard.slaBySubDivision.slaCompliancePercent:SLA Compliance %`,
} as const;

export const DASHBOARD_SLA_TOOLTIP_LABELS = {
  NoRfisDivision: $localize`:@@dashboard.slaBySubDivision.tooltipNoRfisDivision:No RFIs in this division`,
  NoRfisSubDivision: $localize`:@@dashboard.slaBySubDivision.tooltipNoRfisSubDivision:No RFIs in this sub-division`,
} as const;

export const DASHBOARD_TAB_LABELS = {
  AuditOverview: $localize`:@@dashboard.main.tabAuditOverview:Audit Overview`,
  Findings: $localize`:@@dashboard.main.tabFindings:Findings`,
  Rfi: $localize`:@@dashboard.main.tabRfi:RFI`,
  StaffPerformance: $localize`:@@dashboard.main.tabStaffPerformance:Staff Performance`,
  Compliance: $localize`:@@dashboard.main.tabCompliance:Compliance`,
} as const;

export const DASHBOARD_FINDINGS_KPI_LABELS = {
  OpenFindings: $localize`:@@dashboard.findings.kpiOpenFindings:Open Findings`,
  ClosureRate: $localize`:@@dashboard.findings.kpiClosureRate:Closure Rate`,
  OverdueFindings: $localize`:@@dashboard.findings.kpiOverdueFindings:Overdue Findings`,
  RepeatedFindings: $localize`:@@dashboard.findings.kpiRepeatedFindings:Repeated Findings`,
  CriticalHighOpen: $localize`:@@dashboard.findings.kpiCriticalHighOpen:Critical/High Open`,
} as const;

export const DASHBOARD_FINDINGS_LABELS = {
  Unassigned: $localize`:@@dashboard.findings.unassigned:Unassigned`,
  NumberOfFindings: $localize`:@@dashboard.findings.numberOfFindings:Number of Findings`,
} as const;

export const DASHBOARD_AGING_BUCKET_LABELS = {
  Under30: $localize`:@@dashboard.findings.agingUnder30:< 30 days`,
  Days31To60: $localize`:@@dashboard.findings.aging31to60:31-60 days`,
  Over60: $localize`:@@dashboard.findings.agingOver60:> 60 days`,
} as const;

export const DASHBOARD_OVERVIEW_KPI_LABELS = {
  TotalAudits: $localize`:@@dashboard.overview.kpiTotalAudits:Total Audits`,
  CompletionRate: $localize`:@@dashboard.overview.kpiCompletionRate:Completion Rate`,
  OverdueAudits: $localize`:@@dashboard.overview.kpiOverdueAudits:Overdue Audits`,
  HighRiskScopesNotStarted: $localize`:@@dashboard.overview.kpiHighRiskScopesNotStarted:High-Risk Scopes Not Started`,
} as const;

export const DASHBOARD_AUDIT_STATUS_LABELS: Record<string, string> = {
  'In Progress': $localize`:@@common.inProgress:In Progress`,
  Planned: $localize`:@@common.planned:Planned`,
  Completed: $localize`:@@common.completed:Completed`,
  Overdue: $localize`:@@common.overdue:Overdue`,
  'On Hold': $localize`:@@common.onHold:On Hold`,
  Cancelled: $localize`:@@common.cancelled:Cancelled`,
  Draft: $localize`:@@common.draft:Draft`,
};

export const DASHBOARD_WEEKDAY_LABELS = [
  $localize`:@@dashboard.overview.weekdaySun:Sun`,
  $localize`:@@dashboard.overview.weekdayMon:Mon`,
  $localize`:@@dashboard.overview.weekdayTue:Tue`,
  $localize`:@@dashboard.overview.weekdayWed:Wed`,
  $localize`:@@dashboard.overview.weekdayThu:Thu`,
  $localize`:@@dashboard.overview.weekdayFri:Fri`,
  $localize`:@@dashboard.overview.weekdaySat:Sat`,
] as const;

export const DASHBOARD_STAFF_KPI_LABELS = {
  TotalStaff: $localize`:@@dashboard.staff.kpiTotalStaff:Total Staff`,
  AvgUtilization: $localize`:@@dashboard.staff.kpiAvgUtilization:Avg Utilization`,
  AvgClosureRate: $localize`:@@dashboard.staff.kpiAvgClosureRate:Avg Closure Rate`,
  TotalTasks: $localize`:@@dashboard.staff.kpiTotalTasks:Total Tasks`,
} as const;

export const DASHBOARD_STAFF_LABELS = {
  ActiveAuditors: $localize`:@@dashboard.staff.kpiActiveAuditors:Active auditors`,
  UtilizationPercent: $localize`:@@dashboard.staff.utilizationPct:Utilization %`,
  ClosureRatePercent: $localize`:@@dashboard.staff.closureRatePct:Closure Rate %`,
  Completed: $localize`:@@common.completed:Completed`,
  Pending: $localize`:@@common.pending:Pending`,
  StaffCount: $localize`:@@dashboard.staff.staffCount:Staff Count`,
  AvgUtilizationPercent: $localize`:@@dashboard.staff.avgUtilizationPct:Avg Utilization %`,
} as const;

export const DASHBOARD_STAFF_ROLE_LABELS: Record<string, string> = {
  'Senior Auditor': $localize`:@@dashboard.staff.roleSeniorAuditor:Senior Auditor`,
  Auditor: $localize`:@@dashboard.staff.roleAuditor:Auditor`,
  'Audit Manager': $localize`:@@dashboard.staff.roleAuditManager:Audit Manager`,
};

export const DASHBOARD_COMPLIANCE_CARD_LABELS = {
  TotalComplianceScopes: $localize`:@@dashboard.compliance.totalComplianceScopes:Total Compliance Scopes`,
  AvgCoverage: $localize`:@@dashboard.compliance.avgCoverage:Avg Coverage`,
  NotMapped: $localize`:@@dashboard.compliance.notMappedCard:Not Mapped`,
  UpcomingRenewals: $localize`:@@dashboard.compliance.upcomingRenewals:Upcoming Renewals`,
} as const;

export const DASHBOARD_COMPLIANCE_CHART_LABELS = {
  CoveragePercent: $localize`:@@dashboard.compliance.coveragePercentDataset:Coverage %`,
  FullCoverage: $localize`:@@dashboard.compliance.tierFullCoverage:Full Coverage`,
  Partial: $localize`:@@dashboard.compliance.tierPartial:Partial`,
  NotMapped: $localize`:@@dashboard.compliance.tierNotMapped:Not Mapped`,
  NumberOfScopes: $localize`:@@dashboard.compliance.numberOfScopesDataset:Number of Scopes`,
} as const;

export const DASHBOARD_RFI_STATUS_LABELS: Record<string, string> = {
  pending: $localize`:@@common.pending:Pending`,
  overdue: $localize`:@@common.overdue:Overdue`,
  'under-review': $localize`:@@common.underReview:Under Review`,
  completed: $localize`:@@common.completed:Completed`,
  reopened: $localize`:@@common.reopened:Reopened`,
};

export const DASHBOARD_RFI_CARD_LABELS = {
  TotalRfis: $localize`:@@dashboard.rfi.totalRfis:Total RFIs`,
} as const;

export const DASHBOARD_RFI_LABELS = {
  ReopenedEscalationReason: $localize`:@@dashboard.rfi.reopenedEscalationReason:RFI was reopened for additional support.`,
} as const;

export const DASHBOARD_RFI_SLA_CHART_LABELS = {
  CompliancePercent: $localize`:@@dashboard.rfi.slaCompliancePercent:SLA Compliance %`,
  FullyCompliant: $localize`:@@dashboard.rfi.legendFullyCompliant:100% Compliant`,
  BelowTarget: $localize`:@@dashboard.rfi.legendBelowTarget:Below Target`,
} as const;
