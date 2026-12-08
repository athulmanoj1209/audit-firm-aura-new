/** Max length of the Publish Notes field (same as Reports.PublishNotes nvarchar(1000)). */
export const PUBLISH_NOTES_MAX_LENGTH = 1000;

/** Shown (database mode) for every field the database report does not have. */
export const PUBLISH_REPORT_NO_DATA = '_';

/** Same paging as the Generate Report page (multiples of the grid's columns). */
export const PUBLISH_REPORT_PAGE_SIZE = 6;
export const PUBLISH_REPORT_ROWS_PER_PAGE_OPTIONS = [6, 12, 18, 24, 40, 56];

/** Max length of the Sign-off Notes field (same as Reports.SignOffNotes nvarchar(1000)). */
export const SIGN_OFF_NOTES_MAX_LENGTH = 1000;

export const PUBLISH_REPORT_CONFIRM = {
  Title: $localize`:@@audit.auditReport.confirmSignOffPublishTitle:Confirm Sign-off and Publish`,
  Message: (reportTitle: string): string =>
    $localize`:@@audit.auditReport.confirmSignOffPublishMessage:Are you sure you want to sign off and publish "${reportTitle}:reportTitle:"? Once published, it will no longer be listed for sign-off and publishing.`,
  ConfirmLabel: $localize`:@@audit.auditReport.yesSignOffPublish:Yes, Sign-off and Publish`,
} as const;

export const PUBLISH_REPORT_MESSAGES = {
  Published: (reportTitle: string): string =>
    $localize`:@@audit.auditReport.reportSignedOffPublished:"${reportTitle}:reportTitle:" has been signed off and published.`,
  NotesRequired: $localize`:@@audit.auditReport.publishNotesRequired:Publish notes are required`,
  NotesTooLong: $localize`:@@audit.auditReport.publishNotesTooLong:Publish notes cannot exceed ${PUBLISH_NOTES_MAX_LENGTH}:max: characters`,
  SignOffNotesRequired: $localize`:@@audit.auditReport.signOffNotesRequired:Sign-off notes are required`,
  SignOffNotesTooLong: $localize`:@@audit.auditReport.signOffNotesTooLong:Sign-off notes cannot exceed ${SIGN_OFF_NOTES_MAX_LENGTH}:max: characters`,
  LoadFailed: $localize`:@@audit.auditReport.approvedReportsLoadFailed:Failed to load the approved reports. Please try again.`,
  PublishFailed: $localize`:@@audit.auditReport.signOffPublishFailed:Failed to sign off and publish the report. Please try again.`,
} as const;
