/**
 * Where the report list pages (Generate Report, Review Draft Reports) read
 * their rows from:
 *   'static'   - the existing hard-coded seed data (unchanged)
 *   'database' - the real reports from the API (GET /Audit/reports...)
 */
export type ReportDataSource = 'static' | 'database';

/**
 * The active source. Comment/uncomment before startup to switch -
 * same pattern as CLIENT_MODE_VALUE in core/config/client-mode.ts.
 */
 export const REPORT_DATA_SOURCE: ReportDataSource = 'static';
// export const REPORT_DATA_SOURCE: ReportDataSource = 'database';

/** True when the lists should come from the database. (The cast keeps the
 *  check valid whichever line above is active.) */
export const IS_DATABASE_REPORT_SOURCE = (REPORT_DATA_SOURCE as ReportDataSource) === 'database';
