import { UserRole } from '@/types/common';
import { applyDecorators, SetMetadata } from '@nestjs/common';
import { REQUIRED_PERMISSION } from '../constants/constants';
import { ApiBearerAuth } from '@nestjs/swagger';

export const Require = (...roles: UserRole[]) =>
  applyDecorators(SetMetadata(REQUIRED_PERMISSION, roles), ApiBearerAuth());
