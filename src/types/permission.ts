export enum PermissionResource {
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
  recource: PermissionResource;
  action: PermissionAction[];
};

// export type RequiredPermission = {
//   recource: PermissionResource;
//   action: PermissionAction;
// };

export type RequiredPermission = 'admin' | 'customer' | 'cleaner' | 'manager';
