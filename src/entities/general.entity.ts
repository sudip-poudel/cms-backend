import { Entity, OneToOne } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

@Entity()
export class General extends BaseEntity {
  @OneToOne(() => User, (u) => u.general)
  user!: User;
}
