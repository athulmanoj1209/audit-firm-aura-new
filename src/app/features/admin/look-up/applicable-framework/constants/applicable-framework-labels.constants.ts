import { ApplicableFrameworkStatus, ApplicableFrameworkStatuses } from "./applicable-framework.constants";

/** Non-translated labels and option metadata for the applicable-framework lookup module. */
export const APPLICABLEFRAMEWORK_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const APPLICABLEFRAMEWORK_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const APPLICABLE_FRAMEWORK_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Details: $localize`:@@admin.applicableFramework.details:Applicable Framework Details`,
  Remove: $localize`:@@common.remove:Remove`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const APPLICABLE_FRAMEWORK_STATUS_LABELS: Record<ApplicableFrameworkStatus,string> = {
  [ApplicableFrameworkStatuses.Active]: $localize`:@@common.active:Active`,
  [ApplicableFrameworkStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const APPLICABLE_FRAMEWORK_FORM_LABELS = {
  EditTitle: $localize`:@@admin.applicableFramework.editTitle:Edit Framework`,
  AddTitle: $localize`:@@admin.applicableFramework.addTitle:Add Applicable Framework`,
  EditSubtitle: $localize`:@@admin.applicableFramework.editSubtitle:Update the framework details`,
  AddSubtitle: $localize`:@@admin.applicableFramework.addSubtitle:Register a new regulatory or professional framework`,
  AddToList: $localize`:@@admin.applicableFramework.addToList:+ Add to List`,
  AddFramework: $localize`:@@admin.applicableFramework.addFramework:Add Framework`,
  ActiveStatusHint: $localize`:@@admin.applicableFramework.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.applicableFramework.inactiveStatusHint:Inactive — hidden from dropdowns and reports`,
} as const;

