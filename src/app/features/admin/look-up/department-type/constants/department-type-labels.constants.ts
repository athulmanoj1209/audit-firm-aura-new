import { DepartmentTypeStatus, DepartmentTypeStatuses } from "./department-type.constants";

/** Non-translated labels and option metadata for the department-type lookup module. */
export const DEPARTMENTTYPE_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const DEPARTMENTTYPE_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const DEPARTMENT_TYPE_LABELS = {
  NewDepartmentType: $localize`:@@admin.departmentType.newDepartmentType:+ New Department Type`,
  View: $localize`:@@common.view:View`,
  Edit: $localize`:@@common.edit:Edit`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Remove: $localize`:@@common.remove:Remove`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
  Details: $localize`:@@admin.departmentType.details:Department Type Details`,
} as const;

export const DEPARTMENT_TYPE_STATUS_LABELS: Record<DepartmentTypeStatus, string> = {
  [DepartmentTypeStatuses.Active]: $localize`:@@common.active:Active`,
  [DepartmentTypeStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const DEPARTMENT_TYPE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.departmentType.editTitle:Edit Department Type`,
  AddTitle: $localize`:@@admin.departmentType.addTitle:Add Department Type`,
  EditSubtitle: $localize`:@@admin.departmentType.editSubtitle:Update the department type details`,
  AddSubtitle: $localize`:@@admin.departmentType.addSubtitle:Create a new department type classification`,
  AddToList: $localize`:@@admin.departmentType.addToList:+ Add to List`,
  AddDepartmentType: $localize`:@@admin.departmentType.addDepartmentType:Add Department Type`,
  ActiveStatusHint: $localize`:@@admin.departmentType.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.departmentType.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
} as const;