/* ── Report review (reviewer comments) ──────────────────────────────────── */

/**
 * Every "Review" button on Review Draft Reports opens this report for now
 * (report 10 = built from template 540).
 * TODO: pass the real draft report's reportId once draft reports come from the API.
 */
export const REVIEW_STATIC_REPORT_ID = 10;

/** `?mode=` values understood by the report editor. */
export const REPORT_EDITOR_MODES = {
  /** Read-only report + reviewer comments, Save / Submit (Approve / Reject). */
  Review: 'review',
} as const;

export const REPORT_EDITOR_MODE_QUERY_PARAM = 'mode';

/**
 * Generate Reports "View Report" opens this report for every seed/static
 * report (they have no report in the database).
 * TODO: remove once all reports come from the API.
 */
export const VIEW_STATIC_REPORT_ID = 10;

/**
 * `?entryId=` - the Generate Reports entry id (e.g. "AUD-DXB-2026-1234") a new
 * database report is being created for. The editor stamps the created
 * reportId back onto that entry so its "View Report" reopens the same report.
 */
export const REPORT_EDITOR_ENTRY_QUERY_PARAM = 'entryId';

/**
 * Shown instead of the author's name on the logged-in auditor's own comments.
 * (The reviewer is the logged-in auditor - log in as bob.smith@aura.local or
 * emma.clarke@aura.local to review report 10 at level 1 / level 2.)
 */
export const REVIEW_COMMENT_YOU_LABEL = 'You';
