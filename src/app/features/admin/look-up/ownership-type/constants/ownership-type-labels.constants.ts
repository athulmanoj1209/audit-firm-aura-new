export const OWNERSHIP_TYPE_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const OWNERSHIP_TYPE_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

export const OWNERSHIP_TYPE_LABELS = {
  View: $localize`:@@common.view:View`,
  Edit: $localize`:@@common.edit:Edit`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Close: $localize`:@@common.close:Close`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  Remove: $localize`:@@common.remove:Remove`,
  AddToList: $localize`:@@common.addToList:Add to List`,
  PendingSubmission: $localize`:@@common.pendingSubmission:Pending Submission`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const OWNERSHIP_TYPE_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

export const OWNERSHIP_TYPE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.ownershipType.editTitle:Edit Ownership Type`,
  AddTitle: $localize`:@@admin.ownershipType.addTitle:Add Ownership Type`,
  EditSubtitle: $localize`:@@admin.ownershipType.editSubtitle:Update ownership classification details`,
  AddSubtitle: $localize`:@@admin.ownershipType.addSubtitle:Create a new ownership classification`,
  ActiveStatusHint: $localize`:@@admin.ownershipType.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.ownershipType.inactiveStatusHint:Inactive — hidden from selection lists.`,
  AddOwnershipType: $localize`:@@admin.ownershipType.addOwnershipType:Add Ownership Type`,
} as const;

export const ownershipTypeAddMultipleLabel = (count: number): string => $localize`:@@admin.ownershipType.addMultiple:${count} Ownership Types`;
export const ownershipTypeUpdatedMessage = (name: string): string => $localize`:@@admin.ownershipType.updatedSuccess:"${name}" has been successfully updated.`;
export const ownershipTypeAddedMessage = (name: string): string => $localize`:@@admin.ownershipType.addedSuccess:"${name}" has been successfully added.`;
export const ownershipTypeMultipleAddedMessage = (count: number): string => $localize`:@@admin.ownershipType.multipleAddedSuccess:${count} ownership types have been successfully added.`;
export const ownershipTypeActivatedMessage = (name: string): string => $localize`:@@admin.ownershipType.activated:"${name}" activated.`;
export const ownershipTypeDeactivatedMessage = (name: string): string => $localize`:@@admin.ownershipType.deactivated:"${name}" deactivated.`;