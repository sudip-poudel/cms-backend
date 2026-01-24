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

export const checkUserPermission = (
  user: AuthPayload,
  requiredPermissions: RequiredPermission[],
): boolean => {
  if (requiredPermissions.length === 0) {
    return true;
  }

  if ('type' in user) {
    if (user.type === UserRole.ADMIN) {
      return true;
    }
    if (
      user.type === UserRole.CLEANER &&
      requiredPermissions.includes('cleaner')
    ) {
      return true;
    }
  } else if ('customerId' in user) {
    // CustomerPayload
    if (requiredPermissions.includes('customer')) {
      return true;
    }
  }

  return false;
};
