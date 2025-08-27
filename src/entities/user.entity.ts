import {
  Collection,
  Entity,
  Enum,
  OneToMany,
  OneToOne,
  Property,
} from '@mikro-orm/postgresql';
import { BaseEntity } from './base.entity';
import { Staff } from './staff.entity';
import { Asset } from './asset.entity';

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

  @OneToMany(() => Staff, (s) => s.user)
  staffs = new Collection<Staff>(this);

  @Property({ type: 'string', nullable: true })
  password: string | null;

  @OneToOne(() => Asset, { nullable: true })
  image: Asset | null;
}
