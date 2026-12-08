export const DraftReportRequestViewModes = { Grid: 'grid', List: 'list' } as const;
export type DraftReportRequestViewMode = (typeof DraftReportRequestViewModes)[keyof typeof DraftReportRequestViewModes];

export const DRAFT_REPORT_STATUSES = {
  InReview: 'in-review',
  ReviewInProgress: 'review-in-progress'
} as const;

export type DraftReportStatus = typeof DRAFT_REPORT_STATUSES[keyof typeof DRAFT_REPORT_STATUSES];

export const DRAFT_REPORT_REQUEST_PAGE_SIZE = 8;
export const DRAFT_REPORT_REQUEST_PAGE_SIZE_OPTIONS: number[] = [8, 25, 50, 100];
export const DRAFT_REPORT_REQUEST_ROUTE = ['/audit/reports'] as const;

export const DRAFT_REPORT_REQUEST_TYPE_ICONS: Record<string, string> = {
  Weekly: 'pi-calendar',
  Monthly: 'pi-calendar-plus',
  Quarterly: 'pi-history',
  'Half Yearly': 'pi-history',
  Yearly: 'pi-calendar-times',
};

