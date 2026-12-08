export const INDUSTRY_TYPE_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const INDUSTRY_TYPE_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

export const INDUSTRY_TYPE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Delete: $localize`:@@common.delete:Delete`,
  Deleted: $localize`:@@common.deleted:Deleted`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  Remove: $localize`:@@common.remove:Remove`,
} as const;

export const INDUSTRY_TYPE_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

export const INDUSTRY_TYPE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.industryType.editTitle:Edit Industry Type`,
  AddTitle: $localize`:@@admin.industryType.addTitle:Add Industry Type`,
  EditSubtitle: $localize`:@@admin.industryType.editSubtitle:Update industry classification details`,
  AddSubtitle: $localize`:@@admin.industryType.addSubtitle:Create a new industry classification`,
  ActiveStatusHint: $localize`:@@admin.industryType.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.industryType.inactiveStatusHint:Inactive — hidden from selection lists.`,
} as const;

export const industryTypeActivatedMessage = (name: string): string => $localize`:@@admin.industryType.activatedMessage:"${name}" activated.`;
export const industryTypeDeactivatedMessage = (name: string): string => $localize`:@@admin.industryType.deactivatedMessage:"${name}" deactivated.`;
export const industryTypeDeleteConfirmationMessage = (name: string): string => $localize`:@@admin.industryType.deleteConfirmation:Delete "${name}"? This cannot be undone.`;
export const industryTypeRemovedMessage = (name: string): string => $localize`:@@admin.industryType.removed:"${name}" removed.`;
export const industryTypeAddMultipleLabel = (count: number): string => $localize`:@@admin.industryType.addMultiple:${count} Industry Types`;
export const industryTypeUpdatedMessage = (name: string): string => $localize`:@@admin.industryType.updated:"${name}" has been successfully updated.`;
export const industryTypeAddedMessage = (name: string): string => $localize`:@@admin.industryType.added:"${name}" has been successfully added.`;
export const industryTypeMultipleAddedMessage = (count: number): string => $localize`:@@admin.industryType.multipleAdded:${count} industry types have been successfully added.`;
