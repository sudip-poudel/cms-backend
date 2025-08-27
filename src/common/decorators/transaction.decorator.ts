import { Transactional } from '@mikro-orm/core';
import { applyDecorators } from '@nestjs/common';

export const Transaction = () => applyDecorators(Transactional());
