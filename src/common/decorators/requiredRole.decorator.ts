import { applyDecorators, SetMetadata } from '@nestjs/common';
import { REQUIRED_PERMISSION } from '../constants/constants';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RequiredPermission } from '@/types/permission';

export const Require = (...perms: RequiredPermission[]) =>
  applyDecorators(SetMetadata(REQUIRED_PERMISSION, perms), ApiBearerAuth());
