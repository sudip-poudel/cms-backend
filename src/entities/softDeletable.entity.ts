import { SoftDelete } from '@/common/decorators';
import { Index, Property, ManyToOne, Ref } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

@SoftDelete({
  field: 'deletedAt',
  defaultIsDeleted: false,
  enabled: true,
})
export abstract class SoftDeletableEntity extends BaseEntity {
  @Index()
  @Property({ type: 'timestamp with time zone', nullable: true })
  deletedAt?: Date | null;

  @ManyToOne(() => User, { nullable: true })
  deletedBy?: Ref<User> | null;
}
