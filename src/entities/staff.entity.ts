import {
  Entity,
  ManyToOne,
  OneToOne,
  Property,
  Rel,
  Unique,
} from '@mikro-orm/postgresql';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { Permission } from '@/types/permission';

@Entity()
export class Staff extends BaseEntity {
  @ManyToOne(() => User)
  createdBy!: Rel<User>;

  @OneToOne(() => User, { nullable: true })
  endedBy!: Rel<User> | null;

  @Property({ type: 'timestamptz', nullable: true })
  endedAt: Date | null;

  @ManyToOne(() => User)
  @Unique() // for now one staff one user
  user!: Rel<User>;

  @Property({ type: 'json' })
  permissions!: Permission[];
}
