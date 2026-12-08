/** Non-localized dashboard messages. User-facing translated copy remains in components. */
export const DASHBOARD_MESSAGES = {
  EmptyValue: '—',
} as const;

export const dashboardAgingTooltipFindingOne = (count: number): string => $localize`:@@dashboard.agingDetail.tooltipFindingOne:${count}:count: finding`;
export const dashboardAgingTooltipFindingOther = (count: number): string => $localize`:@@dashboard.agingDetail.tooltipFindingOther:${count}:count: findings`;

export const dashboardAuditsByRiskTooltipMessage = (count: number): string => $localize`:@@dashboard.auditsByRisk.tooltipAudits:${count}:count: audits`;

export const dashboardSubDivisionTabTitle = (division: string): string => $localize`:@@dashboard.auditsBySubDivision.tabTitleSubDivisionOf:Sub-division of ${division}:division:`;
export const dashboardAuditsBySubDivisionTooltipMessage = (count: number): string => $localize`:@@dashboard.auditsBySubDivision.tooltipAudits:${count}:count: audits`;

export const dashboardFindingsBySubDivisionTooltipMessage = (series: string, count: number): string => $localize`:@@dashboard.findingsBySubDivision.tooltipFindings:${series}:series:: ${count}:count: findings`;

export const dashboardRfiBySubDivisionTooltipOne = (status: string): string => $localize`:@@dashboard.rfiBySubDivision.tooltipOne:${status}:status:: 1 RFI`;
export const dashboardRfiBySubDivisionTooltipMany = (status: string, count: number): string => $localize`:@@dashboard.rfiBySubDivision.tooltipMany:${status}:status:: ${count}:count: RFIs`;

export const dashboardSlaCompliantMessage = (percent: number): string => $localize`:@@dashboard.slaBySubDivision.tooltipCompliant:${percent}:percent:% compliant`;

export const dashboardFindingsViewKpiAriaMessage = (label: string): string => $localize`:@@dashboard.findings.viewKpiAria:View ${label}:label:`;
export const dashboardFindingsLegendShowAriaMessage = (label: string): string => $localize`:@@dashboard.findings.legendShowAria:Show ${label}:label:`;
export const dashboardFindingsLegendHideAriaMessage = (label: string): string => $localize`:@@dashboard.findings.legendHideAria:Hide ${label}:label:`;
export const dashboardFindingsKpiTotalMessage = (total: number): string => $localize`:@@dashboard.findings.kpiTotalSub:${total}:total: total`;
export const dashboardFindingsKpiClosedOfTotalMessage = (closed: number, total: number): string => $localize`:@@dashboard.findings.kpiClosedOfTotalSub:${closed}:closed: of ${total}:total: closed`;

export const dashboardOverviewInProgressMessage = (count: number): string => $localize`:@@dashboard.overview.kpiInProgressSub:${count}:count: in progress`;
export const dashboardOverviewPlansCompletedMessage = (completed: number, total: number): string => $localize`:@@dashboard.overview.kpiPlansCompletedSub:${completed}:completed: of ${total}:total: plans completed`;
export const dashboardOverviewKpiAriaMessage = (label: string): string => $localize`:@@dashboard.overview.kpiViewAriaLabel:View ${label}:label:`;
export const dashboardOverviewLegendShowAriaMessage = (label: string): string => $localize`:@@dashboard.overview.legendShowAriaLabel:Show ${label}:label:`;
export const dashboardOverviewLegendHideAriaMessage = (label: string): string => $localize`:@@dashboard.overview.legendHideAriaLabel:Hide ${label}:label:`;
export const dashboardOverviewCalendarDotTitle = (name: string, status: string): string => $localize`:@@dashboard.overview.calendarDotTitle:${name}:name: — ${status}:status:`;
export const dashboardOverviewOthersMessage = (count: number): string => $localize`:@@dashboard.overview.othersSegment:Others (${count}:count:)`;

export const dashboardStaffChangeFromLastMonthMessage = (change: string): string => $localize`:@@dashboard.staff.kpiChangeFromLastMonth:${change}:change: from last month`;
export const dashboardStaffOfAssignedMessage = (assigned: number): string => $localize`:@@dashboard.staff.kpiOfAssigned:of ${assigned}:assigned: assigned`;
export const dashboardStaffLegendShowAriaMessage = (label: string): string => $localize`:@@dashboard.staff.legendShowAria:Show ${label}:label:`;
export const dashboardStaffLegendHideAriaMessage = (label: string): string => $localize`:@@dashboard.staff.legendHideAria:Hide ${label}:label:`;

export const dashboardComplianceFullyMappedMessage = (count: number): string => $localize`:@@dashboard.compliance.fullyMappedSub:${count}:count: fully mapped`;
export const dashboardComplianceFromLastMonthMessage = (percent: number): string => $localize`:@@dashboard.compliance.fromLastMonthSub:↑ ${percent}:percent:% from last month`;
export const dashboardComplianceWithinDaysMessage = (days: number): string => $localize`:@@dashboard.compliance.within90DaysSub:Within ${days}:days: days`;

export const dashboardComplianceShowItemMessage = (label: string): string => $localize`:@@dashboard.compliance.showItem:Show ${label}:label:`;
export const dashboardComplianceHideItemMessage = (label: string): string => $localize`:@@dashboard.compliance.hideItem:Hide ${label}:label:`;

export const dashboardRfiViewCardMessage = (label: string): string => $localize`:@@dashboard.rfi.viewCard:View ${label}:label:`;
export const dashboardRfiLegendShowMessage = (label: string): string => $localize`:@@dashboard.rfi.legendShow:Show ${label}:label:`;
export const dashboardRfiLegendHideMessage = (label: string): string => $localize`:@@dashboard.rfi.legendHide:Hide ${label}:label:`;
