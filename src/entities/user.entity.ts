import {
  Entity,
  Enum,
  OneToOne,
  Opt,
  Property,
  Rel,
} from '@mikro-orm/postgresql';
import { Asset } from './asset.entity';
import { SoftDeletableEntity } from './softDeletable.entity';
import { UserRole } from './types/user';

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
    default: AuthMode.OTP,
    nativeEnumName: 'auth_mode',
  })
  authMode: AuthMode & Opt;

  @Property({ type: 'string', nullable: true })
  password: string | null;

  @Enum({
    items: () => UserRole,
    nativeEnumName: 'user_role',
  })
  role: UserRole;

  @OneToOne(() => Asset, { nullable: true })
  image: Rel<Asset> | null;
}
