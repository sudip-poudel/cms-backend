import { Entity, OneToOne } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

@Entity()
export class Manager extends BaseEntity {
  @OneToOne(() => User, (u) => u.manager)
  user!: User;
}
