/* ── User-facing text for the final report module ─────────────────────── */

export const FINAL_REPORT_ERROR_MESSAGES = {
  Required: $localize`:@@audit.auditReport.fieldRequired:This field is required.`,
  Invalid: $localize`:@@audit.auditReport.invalidValue:Invalid value.`,
} as const;

/* ── Toasts ───────────────────────────────────────────────────────────── */

export const FINAL_REPORT_TOAST_TITLES = {
  Created: $localize`:@@audit.auditReport.toastCreatedTitle:Report created`,
  Updated: $localize`:@@audit.auditReport.toastUpdatedTitle:Report updated`,
  Activated: $localize`:@@audit.auditReport.toastActivatedTitle:Report activated`,
  Deactivated: $localize`:@@audit.auditReport.toastDeactivatedTitle:Report deactivated`,
} as const;

export const reportCreatedMessage = (reportId: string): string =>
  $localize`:@@audit.auditReport.toastCreated:Report ${reportId}:reportId: created. Opening the editor…`;

export const reportUpdatedMessage = (title: string): string =>
  $localize`:@@audit.auditReport.toastUpdated:Report "${title}:title:" updated successfully.`;

export const reportActivatedMessage = (title: string): string =>
  $localize`:@@audit.auditReport.toastActivated:Report "${title}:title:" activated.`;

export const reportDeactivatedMessage = (title: string): string =>
  $localize`:@@audit.auditReport.toastDeactivated:Report "${title}:title:" deactivated.`;

/** "Internal Audit Report - Dubai Division" */

