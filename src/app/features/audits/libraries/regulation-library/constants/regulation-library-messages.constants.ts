/* ── User-facing text for the regulation library module ───────────────── */

export const REGULATION_TOAST_MESSAGES = {
  Created: $localize`:@@audit.regulationLibrary.added:New regulation has been successfully added.`,
  Updated: $localize`:@@audit.regulationLibrary.updated:Regulation details have been successfully updated.`,
} as const;

/** PrimeNG confirm dialog shown when activating / deactivating a regulation. */
export const regulationActiveConfirmDialog = (activating: boolean, reference: string) => ({
  message: activating
    ? $localize`:@@audit.regulationLibrary.activateConfirmation:Are you sure you want to <strong>activate ${reference}:reference:</strong>?`
    : $localize`:@@audit.regulationLibrary.deactivateConfirmation:Are you sure you want to <strong>deactivate ${reference}:reference:</strong>?`,
  header: $localize`:@@common.confirmation:Confirmation`,
  icon: 'pi pi-exclamation-triangle',
  acceptLabel: activating
    ? $localize`:@@audit.regulationLibrary.yesActivate:✓ Yes, Activate`
    : $localize`:@@audit.regulationLibrary.yesDeactivate:✓ Yes, Deactivate`,
  rejectLabel: $localize`:@@audit.regulationLibrary.no:✕ No`,
  acceptButtonStyleClass: activating
    ? 'confirm-btn confirm-btn--accept confirm-btn--success'
    : 'confirm-btn confirm-btn--accept confirm-btn--danger',
  rejectButtonStyleClass: 'confirm-btn confirm-btn--reject',
});

/** Activate / deactivate tooltips on the list and grid. */
export const REGULATION_ACTIVE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
} as const;

export const filtersButtonLabel = (count: number): string =>
  count > 0
    ? $localize`:@@audit.regulationLibrary.filtersCount:Filters (${count}:count:)`
    : $localize`:@@common.filters:Filters`;

export const linkedItemsTooltip = (count: number): string =>
  count === 1
    ? $localize`:@@audit.regulationLibrary.linkedItem:${count}:count: linked item`
    : $localize`:@@audit.regulationLibrary.linkedItems:${count}:count: linked items`;

export const REGULATION_SUB_DIVISION_FILTER_PLACEHOLDERS = {
  All: $localize`:@@audit.scope.allSubDivisions:All sub-divisions`,
  None: $localize`:@@audit.scope.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

export const REGULATION_FORM_PLACEHOLDERS = {
  Division: $localize`:@@audit.regulationLibrary.selectDivision:Select division`,
  CompanyFirst: $localize`:@@audit.regulationLibrary.selectCompanyFirst:Select a company first`,
  SubDivision: $localize`:@@audit.regulationLibrary.selectSubDivision:Select sub-division`,
  DivisionFirst: $localize`:@@audit.regulationLibrary.selectDivisionFirst:Select a division first`,
  NoSubDivisions: $localize`:@@audit.scope.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

/** Validation messages of the Add / Edit drawer (errorMsg()). */
export const REGULATION_FORM_ERRORS = {
  Required: $localize`:@@audit.regulationLibrary.fieldRequired:This field is required.`,
  Pattern: $localize`:@@audit.regulationLibrary.invalidPattern:Use letters, numbers, / - and . (e.g. CBUAE/BSD/2022/001).`,
  Invalid: $localize`:@@audit.regulationLibrary.invalidValue:Invalid value.`,
  TagsRequired: $localize`:@@audit.regulationLibrary.tagRequired:At least one tag is required.`,
} as const;

export const minLengthMessage = (length: number): string =>
  $localize`:@@audit.regulationLibrary.minimumCharacters:Minimum ${length}:length: characters.`;

export const fileTooLargeMessage = (maxMB: number): string =>
  $localize`:@@audit.regulationLibrary.fileSizeExceeded:File exceeds ${maxMB}:maxMB: MB limit.`;

export const fileSizeLabel = (value: number, unit: 'KB' | 'MB'): string => `${value.toFixed(1)} ${unit}`;

/** Detail page placeholders. */
export const REGULATION_NOT_AVAILABLE = $localize`:@@common.notAvailable:N/A`;
export const REGULATION_FALLBACK_TITLE = $localize`:@@audit.regulationLibrary.fallbackTitle:Regulation Details`;
export const REGULATION_BACK_TO_LIBRARY = $localize`:@@audit.regulationLibrary.backToLibrary:Back to Library`;

export const regulationsRangeLabel = (start: number, end: number, total: number): string =>
  total === 1
    ? $localize`:@@audit.regulationLibrary.rangeSingle:Showing ${start}:start:–${end}:end: of ${total}:total: regulation`
    : $localize`:@@audit.regulationLibrary.range:Showing ${start}:start:–${end}:end: of ${total}:total: regulations`;

export const regulationActiveFiltersLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.regulationLibrary.oneFilterActive:${count}:count: filter active`
    : $localize`:@@audit.regulationLibrary.filtersActive:${count}:count: filters active`;

export const regulationSortByLabel = (label: string): string =>
  $localize`:@@audit.regulationLibrary.sortBy:Sort by ${label}:label:`;

export const regulationUploadHintLabel = (maxSizeMB: number): string =>
  $localize`:@@audit.regulationLibrary.uploadHint:PDF, DOCX, XLSX · max ${maxSizeMB}:maxSizeMB: MB`;

export const regulationWhereUsedTabLabel = (count: number): string =>
  $localize`:@@audit.regulationLibrary.whereUsedCount:Where Used (${count}:count:)`;

export const regulationVersionHistoryTabLabel = (count: number): string =>
  $localize`:@@audit.regulationLibrary.versionHistoryCount:Version History (${count}:count:)`;

export const regulationUserDateLabel = (user: string, date: string): string =>
  $localize`:@@audit.regulationLibrary.userDate:${user}:user: on ${date}:date:`;
