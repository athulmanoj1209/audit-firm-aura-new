export const RFI_CATEGORY_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const RFI_CATEGORY_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

export const RFI_CATEGORY_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Delete: $localize`:@@common.delete:Delete`,
  Deleted: $localize`:@@common.deleted:Deleted`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  Remove: $localize`:@@common.remove:Remove`,
} as const;

export const RFI_CATEGORY_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

export const RFI_CATEGORY_FORM_LABELS = {
  EditTitle: $localize`:@@admin.rfiCategory.editTitle:Edit RFI Category`,
  AddTitle: $localize`:@@admin.rfiCategory.addTitle:Add RFI Category`,
  EditSubtitle: $localize`:@@admin.rfiCategory.editSubtitle:Update RFI category details`,
  AddSubtitle: $localize`:@@admin.rfiCategory.addSubtitle:Create a new RFI category`,
  ActiveStatusHint: $localize`:@@admin.rfiCategory.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.rfiCategory.inactiveStatusHint:Inactive — hidden from selection lists.`,
} as const;

export const rfiCategoryAddMultipleLabel = (count: number): string => $localize`:@@admin.rfiCategory.addMultiple:Add ${count} RFI Categories`;
export const rfiCategoryUpdatedMessage = (name: string): string => $localize`:@@admin.rfiCategory.updated:"${name}" has been successfully updated.`;
export const rfiCategoryAddedMessage = (name: string): string => $localize`:@@admin.rfiCategory.added:"${name}" has been successfully added.`;
export const rfiCategoryMultipleAddedMessage = (count: number): string => $localize`:@@admin.rfiCategory.multipleAdded:${count} RFI categories have been successfully added.`;
export const rfiCategoryActivatedMessage = (name: string): string => $localize`:@@admin.rfiCategory.activatedMessage:"${name}" activated.`;
export const rfiCategoryDeactivatedMessage = (name: string): string => $localize`:@@admin.rfiCategory.deactivatedMessage:"${name}" deactivated.`;
export const rfiCategoryDeleteConfirmationMessage = (name: string): string => $localize`:@@admin.rfiCategory.deleteConfirmation:Delete "${name}"? This cannot be undone.`;
export const rfiCategoryRemovedMessage = (name: string): string => $localize`:@@admin.rfiCategory.removed:"${name}" removed.`;
