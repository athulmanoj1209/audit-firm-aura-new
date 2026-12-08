export const RiskRequestViewModes = { Grid: 'grid', List: 'list' } as const;
export type RiskRequestViewMode = (typeof RiskRequestViewModes)[keyof typeof RiskRequestViewModes];

export const RISK_REQUEST_RATINGS = {
  Critical: 'critical', High: 'high', Medium: 'medium', Low: 'low'
} as const;
export const RISK_REQUEST_PAGE_SIZE = 8;
export const RISK_REQUEST_PAGE_SIZE_OPTIONS: number[] = [8, 25, 50, 100];

export type RiskRequestRating = typeof RISK_REQUEST_RATINGS[keyof typeof RISK_REQUEST_RATINGS];

export const RiskRequestCategories = {
  Operational: 'Operational',
  Financial: 'Financial',
  Compliance: 'Compliance',
  Strategic: 'Strategic',
  ItCyber: 'IT / Cyber',
  Reputational: 'Reputational',
  Legal: 'Legal',
} as const;

export type RiskRequestCategory = typeof RiskRequestCategories[keyof typeof RiskRequestCategories];

export const RISK_REQUEST_CATEGORY_ICONS: Record<RiskRequestCategory, string> = {
  [RiskRequestCategories.Operational]: 'pi-cog',
  [RiskRequestCategories.Financial]: 'pi-dollar',
  [RiskRequestCategories.Compliance]: 'pi-check-square',
  [RiskRequestCategories.Strategic]: 'pi-chart-line',
  [RiskRequestCategories.ItCyber]: 'pi-shield',
  [RiskRequestCategories.Reputational]: 'pi-star',
  [RiskRequestCategories.Legal]: 'pi-book',
};

export const RISK_REQUEST_CATEGORY_DEFAULT_ICON = 'pi-exclamation-circle';


