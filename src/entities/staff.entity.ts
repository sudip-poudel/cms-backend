import { Entity, ManyToOne, OneToOne, Property, Unique } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { Permission } from '@/types/permission';

@Entity()
export class Staff extends BaseEntity {
  @OneToOne(() => User)
  createdBy!: User;

  @OneToOne(() => User, { nullable: true })
  endedBy!: User | null;

  @Property({ type: 'timestamptz', nullable: true })
  endedAt: Date | null;

  @ManyToOne(() => User)
  @Unique() // for now one staff one user
  user!: User;

  @Property({ type: 'json' })
  permissions!: Permission[];
}
