import { Entity, Enum, OneToOne, Opt, Property } from '@mikro-orm/postgresql';
import { BaseEntity } from './base.entity';
import { Manager } from './manager.entity';
import { General } from './general.entity';

export enum AuthMode {
  OTP = 'Otp',
  PASSWORD = 'Password',
}

@Entity()
export class User extends BaseEntity {
  @Property({ type: 'text' })
  fullName!: string;

  @Property({ type: 'text', unique: true })
  email!: string;

  @Enum({ items: () => AuthMode, default: AuthMode.PASSWORD })
  authMode: AuthMode;

  @Property({ type: 'string', nullable: true })
  password: string | null;

  @OneToOne(() => Manager, { nullable: true })
  manager: Manager | null;

  @OneToOne(() => General, { nullable: true })
  general: General | null;

  @Property({ type: 'boolean', default: false })
  isAdmin: boolean & Opt = false;
}
