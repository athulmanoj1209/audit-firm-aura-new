export const EVIDENCE_TYPE_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const EVIDENCE_TYPE_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

export const EVIDENCE_TYPE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Delete: $localize`:@@common.delete:Delete`,
  Deleted: $localize`:@@common.deleted:Deleted`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  Remove: $localize`:@@common.remove:Remove`,
} as const;

export const EVIDENCE_TYPE_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

export const EVIDENCE_TYPE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.evidenceType.editTitle:Edit Evidence Type`,
  AddTitle: $localize`:@@admin.evidenceType.addTitle:Add Evidence Type`,
  EditSubtitle: $localize`:@@admin.evidenceType.editSubtitle:Update evidence type details`,
  AddSubtitle: $localize`:@@admin.evidenceType.addSubtitle:Create a new type of evidence`,
  ActiveStatusHint: $localize`:@@admin.evidenceType.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.evidenceType.inactiveStatusHint:Inactive — hidden from selection lists.`,
} as const;

export const evidenceTypeActivatedMessage = (name: string): string => $localize`:@@admin.evidenceType.activatedMessage:"${name}" activated.`;
export const evidenceTypeDeactivatedMessage = (name: string): string => $localize`:@@admin.evidenceType.deactivatedMessage:"${name}" deactivated.`;
export const evidenceTypeDeleteConfirmationMessage = (name: string): string => $localize`:@@admin.evidenceType.deleteConfirmation:Delete "${name}"? This cannot be undone.`;
export const evidenceTypeRemovedMessage = (name: string): string => $localize`:@@admin.evidenceType.removed:"${name}" removed.`;
export const evidenceTypeAddMultipleLabel = (count: number): string => $localize`:@@admin.evidenceType.addMultiple:${count} Evidence Types`;
export const evidenceTypeUpdatedMessage = (name: string): string => $localize`:@@admin.evidenceType.updated:"${name}" has been successfully updated.`;
export const evidenceTypeAddedMessage = (name: string): string => $localize`:@@admin.evidenceType.added:"${name}" has been successfully added.`;
export const evidenceTypeMultipleAddedMessage = (count: number): string => $localize`:@@admin.evidenceType.multipleAdded:${count} evidence types have been successfully added.`;
