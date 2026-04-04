import { applyDecorators, SetMetadata } from '@nestjs/common';
import { REQUIRED_PERMISSION } from '../constants/constants';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RequiredPermission } from '@/types/permission';

export const Require = (...perms: RequiredPermission[]) => {
  const decorators: MethodDecorator[] = [
    SetMetadata(REQUIRED_PERMISSION, perms),
    ApiBearerAuth(),
  ];

  if (perms.length > 0) {
    decorators.push(
      ApiOperation({
        description:
          'Required Permission: ' +
          perms.map((permission) => permission).join(' or '),
      }),
    );
  }

  return applyDecorators(...decorators);
};
