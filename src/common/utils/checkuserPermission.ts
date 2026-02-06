// import {
//   Permission,
//   PermissionResource,
//   RequiredPermission,
// } from '@/types/permission';

import { UserRole } from '@/entities/types/user';
import { AuthPayload } from './jwt';
import { RequiredPermission } from '@/types/permission';

// export const checkUserPermission = (
//   userPermissions: Permission[],
//   requiredPermissions: RequiredPermission[],
// ): boolean => {
//   if (requiredPermissions.length === 0) {
//     return true;
//   }
//
//   return userPermissions.reduce((hasOneOfPermission, userPermission) => {
//     const hasThisPermission = requiredPermissions.find((requiredPermission) => {
//       const isAdmin = userPermission.recource === PermissionResource.ADMIN;
//       return (
//         isAdmin ||
//         (requiredPermission.recource === userPermission.recource &&
//           userPermission.action.includes(requiredPermission.action))
//       );
//     });
//
//     return hasOneOfPermission || !!hasThisPermission;
//   }, false);
// };

const permissionToRoleMap: Record<RequiredPermission, UserRole> = {
  admin: UserRole.ADMIN,
  cleaner: UserRole.CLEANER,
  manager: UserRole.MANAGER,
  customer: UserRole.CUSTOMER_MANAGER,
};

export const checkUserPermission = (
  user: AuthPayload,
  requiredPermissions: RequiredPermission[],
): boolean => {
  if (requiredPermissions.length === 0) {
    return true;
  }

  if (
    requiredPermissions.some(
      (permission) => permissionToRoleMap[permission] === user.type,
    )
  ) {
    return true;
  }

  // if ('type' in user) {
  //   if (user.type === UserRole.ADMIN) {
  //     return true;
  //   }
  //   if (
  //     user.type === UserRole.CLEANER &&
  //     requiredPermissions.includes('cleaner')
  //   ) {
  //     return true;
  //   }
  // } else if ('customerId' in user) {
  //   // CustomerPayload
  //   if (requiredPermissions.includes('customer')) {
  //     return true;
  //   }
  // } else if ('managerId' in user) {
  //   // ManagerPayload
  //   if (requiredPermissions.includes('manager')) {
  //     return true;
  //   }
  // }

  return false;
};
