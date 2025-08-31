import { Property } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';

export class Job extends BaseEntity {
  @Property({ type: 'string' })
  title!: string;
}
