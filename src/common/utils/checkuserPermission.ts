import { Permission, RequiredPermission } from '@/types/permission';

export const checkUserPermission = (
  userPermissions: Permission[],
  requiredPermissions: RequiredPermission[],
): boolean => {
  if (requiredPermissions.length === 0) {
    return true;
  }

  return userPermissions.reduce((hasOneOfPermission, userPermission) => {
    const hasThisPermission = requiredPermissions.find(
      (requiredPermission) =>
        requiredPermission.recource === userPermission.recource &&
        userPermission.action.includes(requiredPermission.action),
    );

    return hasOneOfPermission || !!hasThisPermission;
  }, false);
};
