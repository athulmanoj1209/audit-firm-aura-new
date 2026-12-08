export const EVENT_TYPE_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const EVENT_TYPE_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

export const EVENT_TYPE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Delete: $localize`:@@common.delete:Delete`,
  Deleted: $localize`:@@common.deleted:Deleted`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  Remove: $localize`:@@common.remove:Remove`,
} as const;

export const EVENT_TYPE_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

export const EVENT_TYPE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.eventType.editTitle:Edit Event Type`,
  AddTitle: $localize`:@@admin.eventType.addTitle:Add Event Type`,
  EditSubtitle: $localize`:@@admin.eventType.editSubtitle:Update event type details`,
  AddSubtitle: $localize`:@@admin.eventType.addSubtitle:Create a new event type`,
  ActiveStatusHint: $localize`:@@admin.eventType.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.eventType.inactiveStatusHint:Inactive — hidden from selection lists.`,
} as const;

export const eventTypeAddMultipleLabel = (count: number): string => $localize`:@@admin.eventType.addMultiple:${count} Event Types`;
export const eventTypeUpdatedMessage = (name: string): string => $localize`:@@admin.eventType.updated:"${name}" has been successfully updated.`;
export const eventTypeAddedMessage = (name: string): string => $localize`:@@admin.eventType.added:"${name}" has been successfully added.`;
export const eventTypeMultipleAddedMessage = (count: number): string => $localize`:@@admin.eventType.multipleAdded:${count} event types have been successfully added.`;
export const eventTypeActivatedMessage = (name: string): string => $localize`:@@admin.eventType.activatedMessage:"${name}" activated.`;
export const eventTypeDeactivatedMessage = (name: string): string => $localize`:@@admin.eventType.deactivatedMessage:"${name}" deactivated.`;
export const eventTypeDeleteConfirmationMessage = (name: string): string => $localize`:@@admin.eventType.deleteConfirmation:Delete "${name}"? This cannot be undone.`;
export const eventTypeRemovedMessage = (name: string): string => $localize`:@@admin.eventType.removed:"${name}" removed.`;
