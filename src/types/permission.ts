export enum PermissionRecource {
  ALL = 'All',

  GENERAL = 'General',

  MANAGER = 'Manager',

  ADMIN = 'Admin',
}

export enum PermissionAction {
  VIEW = 'View',

  EDIT = 'Edit',
}

export type Permission = {
  recource: PermissionRecource;
  action: PermissionAction[];
};

export type RequiredPermission = {
  recource: PermissionRecource;
  action: PermissionAction;
};
