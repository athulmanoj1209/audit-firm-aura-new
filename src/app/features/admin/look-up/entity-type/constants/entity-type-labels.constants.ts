export const ENTITY_TYPE_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const ENTITY_TYPE_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

export const ENTITY_TYPE_LABELS = {
  Details: $localize`:@@admin.entityType.details:Entity Type Details`,
  NewEntityType: $localize`:@@admin.entityType.newEntityType:+ New Entity Type`,
  Entity: $localize`:@@admin.entityType.entityLabel:entity types`,
  View: $localize`:@@common.view:View`,
  Edit: $localize`:@@common.edit:Edit`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Deleted: $localize`:@@common.deleted:Deleted`,
  Delete: $localize`:@@common.delete:Delete`,
  Remove: $localize`:@@common.remove:Remove`,
  Cancel: $localize`:@@common.cancel:Cancel`,
} as const;

export const ENTITY_TYPE_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

export const ENTITY_TYPE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.entityType.editTitle:Edit Entity Type`,
  AddTitle: $localize`:@@admin.entityType.addTitle:Add Entity Type`,
  EditSubtitle: $localize`:@@admin.entityType.editSubtitle:Update entity type details`,
  AddSubtitle: $localize`:@@admin.entityType.addSubtitle:Create a new type of entity`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
  AddEntityType: $localize`:@@admin.entityType.addEntityType:Add Entity Type`,
  ActiveStatusHint: $localize`:@@admin.entityType.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.entityType.inactiveStatusHint:Inactive — hidden from selection lists.`,
} as const;

export const entityTypeDeleteConfirmationMessage = (name: string): string => $localize`:@@admin.entityType.deleteConfirmation:Delete "${name}"? This cannot be undone.`;
export const entityTypeRemovedMessage = (name: string): string => $localize`:@@admin.entityType.removed:"${name}" removed.`;
export const entityTypeActivatedMessage = (name: string): string => $localize`:@@admin.entityType.activatedMessage:"${name}" activated.`;
export const entityTypeDeactivatedMessage = (name: string): string => $localize`:@@admin.entityType.deactivatedMessage:"${name}" deactivated.`;
export const entityTypeAddMultipleLabel = (count: number): string => $localize`:@@admin.entityType.addMultiple:${count} Entity Types`;
export const entityTypeUpdatedMessage = (name: string): string => $localize`:@@admin.entityType.updated:"${name}" has been successfully updated.`;
export const entityTypeAddedMessage = (name: string): string => $localize`:@@admin.entityType.added:"${name}" has been successfully added.`;
export const entityTypeMultipleAddedMessage = (count: number): string => $localize`:@@admin.entityType.multipleAdded:${count} entity types have been successfully added.`;
