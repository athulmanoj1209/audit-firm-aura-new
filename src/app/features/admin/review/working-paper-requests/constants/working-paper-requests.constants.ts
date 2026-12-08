import { WorkingPaperType } from "@/app/features/audits/audit-execution/working-papers/constants/working-papers.constants";

export const WorkingPaperRequestViewModes = { Grid: 'grid', List: 'list' } as const;
export type WorkingPaperRequestViewMode = typeof WorkingPaperRequestViewModes[keyof typeof WorkingPaperRequestViewModes];

export const WORKING_PAPER_REQUEST_RISKS = { 
  Critical: 'critical', High: 'high', Medium: 'medium', Low: 'low'
} as const;
export const WORKING_PAPER_REQUEST_PAGE_SIZE = 8;
export const WORKING_PAPER_REQUEST_PAGE_SIZE_OPTIONS: number[] = [8, 25, 50, 100];


export const WORKING_PAPER_REQUEST_TYPE_ICONS: Record<WorkingPaperType, string> = {
  lead_schedule: 'pi-list',
  test_of_controls: 'pi-verified',
  substantive_test: 'pi-search',
  analytical_review: 'pi-chart-line',
  reconciliation: 'pi-sync',
  memo: 'pi-file-edit',
  confirmation: 'pi-envelope',
  other: 'pi-file',
};

export const WORKING_PAPER_REQUEST_TYPE_DEFAULT_ICON = 'pi-file';

