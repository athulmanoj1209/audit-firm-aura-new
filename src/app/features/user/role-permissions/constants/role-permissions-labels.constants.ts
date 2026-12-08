export const ROLE_PERMISSIONS_LABELS = {
  Title: $localize`:@@user.rolePermission.title:User Roles & Permissions`,
  Subtitle: $localize`:@@user.rolePermission.subtitle:Manage roles and configure module-level access controls`,
  Roles: $localize`:@@user.rolePermission.roles:ROLES`,
  Users: $localize`:@@common.users:users`,
  Permissions: $localize`:@@common.permissions:permissions`,
  System: $localize`:@@common.system:SYSTEM`,
  FullAccess: $localize`:@@user.rolePermission.fullAccess:Full Access`,
  GrantAll: $localize`:@@user.rolePermission.grantAll:Grant all`,
  RevokeAll: $localize`:@@user.rolePermission.revokeAll:Revoke all`,
  SystemRoleNote: $localize`:@@user.rolePermission.systemRoleNote:System roles cannot be modified.`,
} as const;

export const ROLE_PERMISSION_DIALOG_LABELS = {
  AddRoleTitle: $localize`:@@user.rolePermission.addRoleTitle:Add New Role`,
  DeleteRoleTitle: $localize`:@@user.rolePermission.deleteRoleTitle:Delete Role`,
  AddPermissionTypeTitle: $localize`:@@user.rolePermission.addPermissionTypeTitle:Add Permission Type`,
  CreateRole: $localize`:@@user.rolePermission.createRole:Create Role`,
  AddColumn: $localize`:@@user.rolePermission.addColumn:Add Column`,
  CopyPermissionsFrom: $localize`:@@user.rolePermission.copyPermissionsFrom:Copy permissions from`,
} as const;

export const ROLE_PERMISSION_ERRORS = {
  LoadRoles: $localize`:@@user.rolePermission.loadRolesError:Failed to load roles. Please try again.`,
  CreateRole: $localize`:@@user.rolePermission.createRoleError:Failed to create role.`,
  DeleteRole: $localize`:@@user.rolePermission.deleteRoleError:Failed to delete role.`,
  AddPermissionType: $localize`:@@user.rolePermission.addPermissionTypeError:Failed to add permission type.`,
  RemovePermissionType: $localize`:@@user.rolePermission.removePermissionTypeError:Failed to remove permission type.`,
  SavePermissions: $localize`:@@user.rolePermission.savePermissionsError:Failed to save permissions.`,
} as const;

export const ROLE_PERMISSION_ROLE_LABELS = {
  AssistantManagerAuditDescription: $localize`:@@user.rolePermission.assistantManagerAuditDescription:Supports the Audit Manager in planning, supervising, reviewing, and reporting internal audit engagements.`,
} as const;

export const ROLE_PERMISSION_TYPE_LABELS = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  delete: 'Delete',
  preparer: 'Preparer',
  reviewer_l1: 'Reviewer L1',
  reviewer_l2: 'Reviewer L2',
  reviewer_l3: 'Reviewer L3'
} as const;

