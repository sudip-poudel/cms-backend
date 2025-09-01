import {
  Collection,
  Entity,
  Enum,
  OneToMany,
  OneToOne,
  Property,
  Rel,
} from '@mikro-orm/postgresql';
import { Staff } from './staff.entity';
import { Asset } from './asset.entity';
import { SoftDeletableEntity } from './softDeletable.entity';

export enum AuthMode {
  PASSWORD = 'password',
  OTP = 'otp',
}

@Entity()
export class User extends SoftDeletableEntity {
  @Property({ type: 'text' })
  fullName!: string;

  @Property({ type: 'text', unique: true })
  email!: string;

  @Enum({
    items: () => AuthMode,
    default: AuthMode.PASSWORD,
    nativeEnumName: 'auth_mode',
  })
  authMode: AuthMode;

  @OneToMany(() => Staff, (s) => s.user)
  staffs = new Collection<Staff>(this);

  @Property({ type: 'string', nullable: true })
  password: string | null;

  @OneToOne(() => Asset, { nullable: true })
  image: Rel<Asset> | null;
}
