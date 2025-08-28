import { SoftDelete } from '@/common/decorators';
import { Index, ManyToOne, Opt, PrimaryKey, Property } from '@mikro-orm/core';
import { User } from './user.entity';

@SoftDelete({
  field: 'deletedAt',
  defaultIsDeleted: false,
  enabled: true,
})
export abstract class BaseEntity {
  @PrimaryKey({
    type: 'uuid',
    defaultRaw: 'gen_random_uuid()',
  })
  id!: string & Opt;

  @Property({ type: 'timestamp with time zone', onCreate: () => new Date() })
  createdAt: Date & Opt = new Date();

  @Property({ type: 'timestamp with time zone', onUpdate: () => new Date() })
  updatedAt: Date & Opt = new Date();

  @Index()
  @Property({ type: 'timestamp with time zone', nullable: true })
  deletedAt?: Date | null;

  @ManyToOne(() => User, { nullable: true })
  deletedBy?: User | null;
}
