/* ── User-facing text for the report template module ──────────────────── */

/** Inline errors on the Add/Edit dialog's file picker and upload. */
export const REPORT_TEMPLATE_FILE_ERRORS = {
  InUse: $localize`:@@audit.reportTemplate.fileInUseError:This template is currently in use and its file cannot be replaced.`,
  DocxOnly: $localize`:@@audit.reportTemplate.docxOnlyError:Only .docx files are supported.`,
  FileRequired: $localize`:@@audit.reportTemplate.fileRequiredError:Please select a .docx file to upload.`,
} as const;

export const REPORT_TEMPLATE_UPLOAD_ERRORS = {
  UnexpectedResponse: $localize`:@@audit.reportTemplate.unexpectedResponse:Unexpected response from server.`,
  UploadFailed: $localize`:@@audit.reportTemplate.uploadFailed:Failed to upload template. Please try again.`,
  InvalidIndustryType: $localize`:@@audit.reportTemplate.invalidIndustryType:Please select a valid industry type.`,
} as const;

/* ── Toasts ───────────────────────────────────────────────────────────── */

export const REPORT_TEMPLATE_TOAST_TITLES = {
  Updated: $localize`:@@audit.reportTemplate.toastUpdatedTitle:Template updated`,
  Activated: $localize`:@@audit.reportTemplate.toastActivatedTitle:Template activated`,
  Deactivated: $localize`:@@audit.reportTemplate.toastDeactivatedTitle:Template deactivated`,
  Uploaded: $localize`:@@audit.reportTemplate.toastUploadedTitle:Template uploaded`,
  ParsingIssue: $localize`:@@audit.reportTemplate.toastParsingIssueTitle:Template processing issue`,
  ConnectionLost: $localize`:@@audit.reportTemplate.toastConnectionLostTitle:Connection lost`,
} as const;

export const templateUpdatedMessage = (name: string): string =>
  $localize`:@@audit.reportTemplate.toastUpdated:Template "${name}:name:" updated successfully.`;

export const templateActivatedMessage = (name: string): string =>
  $localize`:@@audit.reportTemplate.toastActivated:Template "${name}:name:" activated.`;

export const templateDeactivatedMessage = (name: string): string =>
  $localize`:@@audit.reportTemplate.toastDeactivated:Template "${name}:name:" deactivated.`;

export const templateUploadedMessage = (name: string): string =>
  $localize`:@@audit.reportTemplate.toastUploaded:Template "${name}:name:" uploaded and ready to use.`;

export const templateParsingIssueMessage = (name: string): string =>
  $localize`:@@audit.reportTemplate.toastParsingIssue:Some placeholders in "${name}:name:" could not be read. Check the processing details.`;

export const TEMPLATE_CONNECTION_LOST_MESSAGE =
  $localize`:@@audit.reportTemplate.toastConnectionLost:Lost connection to template processing.`;
