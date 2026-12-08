export const DEPT_HEAD_AUDIT_TEAM_CHART_LABELS = {
  ExitPanMode: $localize`:@@client.auditTeamChart.exitPanMode:Exit Pan Mode`,
  PanMode: $localize`:@@client.auditTeamChart.panMode:Pan Mode`,
  Collapse: $localize`:@@common.collapse:Collapse`,
  Expand: $localize`:@@common.expand:Expand`,
  AllScopes: $localize`:@@client.auditTeamChart.allScopes:All Scopes`,
} as const;

export const auditTeamChartMemberCountLabel = (count: number): string => count === 1 ? $localize`:@@client.auditTeamChart.memberCountOne:${count} member` : $localize`:@@client.auditTeamChart.memberCountMany:${count} members`;
export const deptHeadAuditTeamChartPageSubtitle = (subDivision: string): string => $localize`:@@client.auditTeamChart.pageSubtitle:Viewing ${subDivision} sub-division's audit team hierarchy. Filter by scope to narrow results.`;

