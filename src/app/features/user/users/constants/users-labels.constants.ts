export const USERS_ROLE_LABELS = {
  admin: $localize`:@@common.admin:Admin`,
  manager: $localize`:@@common.manager:Manager`,
  auditor: $localize`:@@common.auditor:Auditor`,
  viewer: $localize`:@@common.viewer:Viewer`,
} as const;

export const USERS_STATUS_LABELS = {
  active: $localize`:@@common.active:Active`,
  pending: $localize`:@@common.pending:Pending`,
  suspended: $localize`:@@common.suspended:Suspended`,
  deleted: $localize`:@@common.deleted:Deleted`,
} as const;

export const USER_DETAIL_STATUS_LABELS = {
  active: $localize`:@@common.active:Active`,
  pending: $localize`:@@common.pendingInvitation:Pending Invitation`,
  suspended: $localize`:@@common.suspended:Suspended`,
  deleted: $localize`:@@common.deleted:Deleted`,
} as const;

export const USER_EXPERTISE_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@common.aml:AML`, value: 'AML' },
  { label: $localize`:@@common.it:IT`, value: 'IT' },
  { label: $localize`:@@common.treasury:Treasury`, value: 'Treasury' },
  { label: $localize`:@@common.finance:Finance`, value: 'Finance' },
  { label: $localize`:@@common.hr:HR`, value: 'HR' },
  { label: $localize`:@@common.operations:Operations`, value: 'Operations' },
];

export const USER_FIELD_LABELS = {
  fullName: $localize`:@@common.fullName:Full Name`,
  email: $localize`:@@common.email:Email`,
  phone: $localize`:@@common.phone:Phone`,
  role: $localize`:@@common.role:Role`,
  company: $localize`:@@common.company:Company`,
  division: $localize`:@@common.division:Division`,
  designation: $localize`:@@common.designation:Designation`,
  employeeId: $localize`:@@common.employeeId:Employee ID`,
  username: $localize`:@@common.username:User name`,
} as const;

export const USERS_FILTER_CHIP_LABELS = {
  Roles: $localize`:@@common.role:Role`,
  Statuses: $localize`:@@common.status:Status`,
  Companies: $localize`:@@common.company:Company`,
  Divisions: $localize`:@@common.division:Division`,
  SubDivisions: $localize`:@@common.subDivision:Sub-Division`,
  ReportsTo: $localize`:@@common.reportsTo:Reports To`,
} as const;

export const USERS_LABELS = {
  Title: $localize`:@@user.title:User Management`,
  Subtitle: $localize`:@@user.subtitle:Manage platform users and roles`,
  NewUser: $localize`:@@user.newUser:+ New User`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Enabled: $localize`:@@common.enabled:Enabled`,
  Disabled: $localize`:@@common.disabled:Disabled`,
} as const;

export const USER_FILTER_PLACEHOLDERS = {
  Roles: $localize`:@@user.allRoles:All roles`,
  Statuses: $localize`:@@user.allStatuses:All statuses`,
  Companies: $localize`:@@user.allCompanies:All companies`,
  Divisions: $localize`:@@user.allDivisions:All divisions`,
  Managers: $localize`:@@user.allManagers:All managers`,
  SubDivisions: $localize`:@@user.allSubDivisions:All sub-divisions`,
  NoSubDivisions: $localize`:@@user.noSubDivisions:No sub-divisions for this division`,
} as const;

export const USER_SORT_LABELS = {
  NameAscending: $localize`:@@user.sortNameAsc:Name (A–Z)`,
  NameDescending: $localize`:@@user.sortNameDesc:Name (Z–A)`,
  RecentlyAdded: $localize`:@@user.sortRecentlyAdded:Recently Added`,
} as const;

export const USER_FORM_LABELS = {
  AddTitle: $localize`:@@user.form.addTitle:Add New User`,
  EditTitle: $localize`:@@user.form.editTitle:Edit User`,
  AddSubtitle: $localize`:@@user.form.addSubtitle:Provision platform access for a new user`,
  EditSubtitle: $localize`:@@user.form.editSubtitle:Update access and account details`,
  AddUser: $localize`:@@user.form.addUser:Add User`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
  UserUpdated: $localize`:@@user.form.userUpdated:User details have been successfully updated.`,
  UserAdded: $localize`:@@user.form.userAdded:New user has been successfully added.`,
} as const;

export const USER_FORM_PLACEHOLDERS = {
  Division: $localize`:@@user.form.selectDivision:Select division`,
  CompanyFirst: $localize`:@@user.form.selectCompanyFirst:Select a company first`,
  DivisionFirst: $localize`:@@user.form.selectDivisionFirst:Select a division first`,
  SubDivision: $localize`:@@user.form.selectSubDivision:Select sub-division`,
  NoSubDivision: $localize`:@@user.form.noSubDivision:No sub-division`,
} as const;

export const USER_RELATIVE_TIME_LABELS = {
  Never: $localize`:@@common.never:Never`,
  JustNow: $localize`:@@common.justNow:Just now`,
} as const;

export const userProfileMinutesAgoLabel = (minutes: number): string => $localize`:@@user.profile.minutesAgo:${minutes} min ago`;
export const userProfileHourAgoLabel = (hours: number): string => $localize`:@@user.profile.hourAgo:${hours} hour ago`;
export const userProfileHoursAgoLabel = (hours: number): string => $localize`:@@user.profile.hoursAgo:${hours} hours ago`;
export const userProfileDayAgoLabel = (days: number): string => $localize`:@@user.profile.dayAgo:${days} day ago`;
export const userProfileDaysAgoLabel = (days: number): string => $localize`:@@user.profile.daysAgo:${days} days ago`;
export const userProfileWeekAgoLabel = (weeks: number): string => $localize`:@@user.profile.weekAgo:${weeks} week ago`;
export const userProfileWeeksAgoLabel = (weeks: number): string => $localize`:@@user.profile.weeksAgo:${weeks} weeks ago`;
export const userProfileMonthAgoLabel = (months: number): string => $localize`:@@user.profile.monthAgo:${months} month ago`;
export const userProfileMonthsAgoLabel = (months: number): string => $localize`:@@user.profile.monthsAgo:${months} months ago`;
export const userProfileYearAgoLabel = (years: number): string => $localize`:@@user.profile.yearAgo:${years} year ago`;
export const userProfileYearsAgoLabel = (years: number): string => $localize`:@@user.profile.yearsAgo:${years} years ago`;
export const userMinutesAgoLabel = (minutes: number): string => $localize`:@@common.minutesAgo:${minutes}m ago`;
export const userHoursAgoLabel = (hours: number): string => $localize`:@@common.hoursAgo:${hours}h ago`;
export const userDaysAgoLabel = (days: number): string => $localize`:@@common.daysAgo:${days}d ago`;
export const userMonthsAgoLabel = (months: number): string => $localize`:@@common.monthsAgo:${months}mo ago`;
export const userYearsAgoLabel = (years: number): string => $localize`:@@common.yearsAgo:${years}y ago`;
export const userFilterChipLabel = (label: string, count: number): string => $localize`:@@user.filterChip:${label}:LABEL:: ${count}:COUNT:`;