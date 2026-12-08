/* Translated labels shared by the Auditor Work Tracker's History and Download views. */

import type { AuditorTrackerDataset, AuditorTrackerExportFormat, TrackerDateBasis, TrackerRecordType } from './auditor-tracker.constants';

export const TRACKER_RECORD_TYPE_LABELS: Record<TrackerRecordType, string> = {
  audit: $localize`:@@common.audit:Audit`,
  scope: $localize`:@@common.scope:Scope`,
  subscope: $localize`:@@common.subScopeSentence:Sub-scope`,
  task: $localize`:@@common.task:Task`,
  rfi: $localize`:@@audit.auditorTracker.rfi:RFI`,
  finding: $localize`:@@audit.auditorTracker.finding:Finding`,
  recommendation: $localize`:@@audit.auditorTracker.recommendation:Recommendation`,
  'working-paper': $localize`:@@audit.auditorTracker.workingPaper:Working Paper`,
};

/** Plural forms used for filter chips and checkboxes. */
export const TRACKER_RECORD_TYPE_PLURAL_LABELS: Record<TrackerRecordType, string> = {
  audit: $localize`:@@audit.auditorTracker.audits:Audits`,
  scope: $localize`:@@audit.auditorTracker.scopes:Scopes`,
  subscope: $localize`:@@audit.auditorTracker.subScopes:Sub-scopes`,
  task: $localize`:@@audit.auditorTracker.tabTasks:Tasks`,
  rfi: $localize`:@@audit.auditorTracker.tabRfis:RFIs`,
  finding: $localize`:@@audit.auditorTracker.tabFindings:Findings`,
  recommendation: $localize`:@@audit.auditorTracker.tabRecommendations:Recommendations`,
  'working-paper': $localize`:@@audit.auditorTracker.tabWorkingPapers:Working Papers`,
};

export const TRACKER_DATE_BASIS_LABELS: Record<TrackerDateBasis, string> = {
  due: $localize`:@@common.dueDate:Due Date`,
  'response-due': $localize`:@@audit.auditorTracker.responseDue:Response Due`,
  target: $localize`:@@audit.auditorTracker.targetDate:Target Date`,
  'last-updated': $localize`:@@audit.auditorTracker.lastUpdated:Last Updated`,
};

export const TRACKER_DATASET_LABELS: Record<AuditorTrackerDataset, { label: string; hint: string }> = {
  ongoing: {
    label: $localize`:@@audit.auditorTracker.datasetCurrent:Ongoing`,
    hint: $localize`:@@audit.auditorTracker.datasetCurrentHint:Open work only`,
  },
  completed: {
    label: $localize`:@@audit.auditorTracker.datasetCompleted:Completed`,
    hint: $localize`:@@audit.auditorTracker.datasetCompletedHint:Completed, closed and approved work`,
  },
  all: {
    label: $localize`:@@common.all:All`,
    hint: $localize`:@@audit.auditorTracker.datasetAllHint:Open and completed work`,
  },
};

export const TRACKER_EXPORT_FORMAT_LABELS: Record<AuditorTrackerExportFormat, string> = {
  xlsx: $localize`:@@audit.auditorTracker.formatExcel:Excel (.xlsx)`,
  csv: $localize`:@@audit.auditorTracker.formatCsv:CSV (.csv)`,
};

/** Column headers of the exported sheet. */
export const TRACKER_EXPORT_COLUMNS = {
  type: $localize`:@@audit.auditorTracker.type:Type`,
  id: 'ID',
  title: $localize`:@@audit.auditorTracker.item:Item`,
  context: $localize`:@@audit.auditorTracker.context:Context`,
  owner: $localize`:@@audit.auditorTracker.responsible:Responsible`,
  priority: $localize`:@@audit.auditorTracker.prioritySeverity:Priority / Severity`,
  status: $localize`:@@common.status:Status`,
  state: $localize`:@@audit.auditorTracker.state:State`,
  overdue: $localize`:@@common.overdue:Overdue`,
  date: $localize`:@@audit.auditorTracker.date:Date`,
  dateBasis: $localize`:@@audit.auditorTracker.dateBasis:Date Basis`,
};

export const TRACKER_STATE_LABELS = {
  open: $localize`:@@audit.auditorTracker.stateOpen:Open`,
  completed: $localize`:@@audit.auditorTracker.stateCompleted:Completed`,
  yes: $localize`:@@common.yes:Yes`,
  no: $localize`:@@common.no:No`,
};
