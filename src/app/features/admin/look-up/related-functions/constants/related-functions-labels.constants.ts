export const RELATED_FUNCTIONS_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const RELATED_FUNCTIONS_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

export const RELATED_FUNCTION_LABELS = {
  View: $localize`:@@common.view:View`,
  Edit: $localize`:@@common.edit:Edit`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Delete: $localize`:@@common.delete:Delete`,
  Deleted: $localize`:@@common.deleted:Deleted`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  Remove: $localize`:@@common.remove:Remove`,
  Close: $localize`:@@common.close:Close`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
  AddToList: $localize`:@@common.addToList:Add to List`,
  PendingSubmission: $localize`:@@common.pendingSubmission:Pending Submission`,
} as const;

export const RELATED_FUNCTION_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

export const RELATED_FUNCTION_FORM_LABELS = {
  EditTitle: $localize`:@@admin.relatedFunction.editTitle:Edit Related Function`,
  AddTitle: $localize`:@@admin.relatedFunction.addTitle:Add Related Function`,
  EditSubtitle: $localize`:@@admin.relatedFunction.editSubtitle:Update function details`,
  AddSubtitle: $localize`:@@admin.relatedFunction.addSubtitle:Create a new related function`,
  AddRelatedFunction: $localize`:@@admin.relatedFunction.addRelatedFunction:Add Related Function`,
  ActiveStatusHint: $localize`:@@admin.relatedFunction.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.relatedFunction.inactiveStatusHint:Inactive — hidden from selection lists.`,
} as const;

export const relatedFunctionAddMultipleLabel = (count: number): string => $localize`:@@admin.relatedFunction.addMultiple:${count} Related Functions`;
export const relatedFunctionUpdatedMessage = (name: string): string => $localize`:@@admin.relatedFunction.updated:"${name}" has been successfully updated.`;
export const relatedFunctionAddedMessage = (name: string): string => $localize`:@@admin.relatedFunction.added:"${name}" has been successfully added.`;
export const relatedFunctionMultipleAddedMessage = (count: number): string => $localize`:@@admin.relatedFunction.multipleAdded:${count} related functions have been successfully added.`;
export const relatedFunctionActivatedMessage = (name: string): string => $localize`:@@admin.relatedFunction.activatedMessage:"${name}" activated.`;
export const relatedFunctionDeactivatedMessage = (name: string): string => $localize`:@@admin.relatedFunction.deactivatedMessage:"${name}" deactivated.`;
export const relatedFunctionDeleteConfirmationMessage = (name: string): string => $localize`:@@admin.relatedFunction.deleteConfirmation:Delete "${name}"? This cannot be undone.`;
export const relatedFunctionRemovedMessage = (name: string): string => $localize`:@@admin.relatedFunction.removed:"${name}" removed.`;
