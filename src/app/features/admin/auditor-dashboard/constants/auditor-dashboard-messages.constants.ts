/* ── Non-translated text on the auditor dashboard ─────────────────────────
 * Everything user-visible is translated with $localize in the components;
 * these are the remaining untranslated strings.
 */

/** Chart.js dataset names on the Execution tab's "by risk" bar charts (shown in tooltips). */
export const EXECUTION_CHART_DATASET_LABELS = {
  Findings: 'Findings',
  Evidences: 'Evidences',
  Observations: 'Observations',
} as const;

export const auditorMinutesAgoMessage = (minutes: number): string => $localize`:@@admin.auditorOverview.minutesAgo:${minutes} min ago`;
export const auditorHourAgoMessage = (hours: number): string => $localize`:@@common.hourAgo:${hours} hr ago`;
export const auditorHoursAgoMessage = (hours: number): string => $localize`:@@admin.auditorOverview.hoursAgo:${hours} hrs ago`;
export const auditorDaysAgoMessage = (days: number): string => $localize`:@@admin.auditorOverview.daysAgo:${days} days ago`;
export const auditorMonthAgoMessage = (months: number): string => $localize`:@@common.monthAgo:${months} month ago`;
export const auditorMonthsAgoMessage = (months: number): string => $localize`:@@admin.auditorOverview.monthsAgo:${months} months ago`;
/* ── Reviews: workflow item messages ───────────────────────────────────── */
export const auditorReviewFindingItem = (title: string): string => $localize`:@@admin.auditorReviews.findingItem:Finding: ${title}:FINDING_TITLE:`;
export const auditorReviewObservationItem = (title: string): string => $localize`:@@admin.auditorReviews.observationItem:Observation: ${title}:OBSERVATION_TITLE:`;
export const auditorReviewEvidenceItem = (title: string): string => $localize`:@@admin.auditorReviews.evidenceItem:Evidence: ${title}:EVIDENCE_TITLE:`;