export const AREAS_OF_EXPERTISE_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const AREAS_OF_EXPERTISE_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

/* ── Shared user-facing labels ───────────────────────────────────────── */

export const AREA_OF_EXPERTISE_LABELS = {
  Details: $localize`:@@admin.areaOfExpertise.details:Area of Expertise Details`,
  Entity: $localize`:@@admin.areaOfExpertise.entityLabel:areas of expertise`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Deleted: $localize`:@@common.deleted:Deleted`,
} as const;

/* ── Add / Edit form labels ──────────────────────────────────────────── */

export const AREA_OF_EXPERTISE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.areaOfExpertise.editTitle:Edit Area of Expertise`,
  AddTitle: $localize`:@@admin.areaOfExpertise.addTitle:Add Area of Expertise`,
  EditSubtitle: $localize`:@@admin.areaOfExpertise.editSubtitle:Update expertise details`,
  AddSubtitle: $localize`:@@admin.areaOfExpertise.addSubtitle:Create a new area of expertise`,
  ActiveStatusHint: $localize`:@@admin.areaOfExpertise.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.areaOfExpertise.inactiveStatusHint:Inactive — hidden from selection lists.`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
  AddArea: $localize`:@@admin.areaOfExpertise.addArea:Add Area of Expertise`,
} as const;

/* ── Status display labels ───────────────────────────────────────────── */

export const AREA_OF_EXPERTISE_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

/* ── Dynamic form labels ─────────────────────────────────────────────── */

export const areaOfExpertiseAddMultipleLabel = (count: number): string => $localize`:@@admin.areaOfExpertise.addMultiple:${count} Areas of Expertise`;

/* ── Success / confirmation messages ────────────────────────────────── */

export const areaOfExpertiseUpdatedSuccessMessage = (name: string): string => $localize`:@@admin.areaOfExpertise.updatedSuccess:"${name}" has been successfully updated.`;
export const areaOfExpertiseAddedSuccessMessage = (name: string): string => $localize`:@@admin.areaOfExpertise.addedSuccess:"${name}" has been successfully added.`;
export const areaOfExpertiseMultipleAddedSuccessMessage = (count: number): string => $localize`:@@admin.areaOfExpertise.multipleAddedSuccess:${count} areas of expertise have been successfully added.`;
export const areaOfExpertiseActivatedMessage = (name: string): string => $localize`:@@admin.areaOfExpertise.activatedMessage:"${name}" activated.`;
export const areaOfExpertiseDeactivatedMessage = (name: string): string => $localize`:@@admin.areaOfExpertise.deactivatedMessage:"${name}" deactivated.`;
export const areaOfExpertiseDeleteConfirmation = (name: string): string => $localize`:@@admin.areaOfExpertise.deleteConfirmation:Delete "${name}"? This cannot be undone.`;
export const areaOfExpertiseRemovedMessage = (name: string): string => $localize`:@@admin.areaOfExpertise.removedMessage:"${name}" removed.`;