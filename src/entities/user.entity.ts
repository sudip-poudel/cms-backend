import {
  Collection,
  Entity,
  Enum,
  ManyToOne,
  OneToMany,
  OneToOne,
  Opt,
  Property,
  Ref,
  Unique,
} from '@mikro-orm/postgresql';
import { Asset } from './asset.entity';
import { SoftDeletableEntity } from './softDeletable.entity';
import { UserRole } from './types/user';
import { SiteCleaner } from './siteCleaner.entity';
import { Cleaner } from './cleaner.entity';
import { CustomerUser } from './customerUser.entity';
import { USER_EMAIL_UNIQUE_CONSTRAINT } from '@/common/constants/constants';
import { Manager } from './manager.entity';

export enum AuthMode {
  PASSWORD = 'password',
  OTP = 'otp',
}

@Entity()
@Unique({
  properties: ['email'],
  name: USER_EMAIL_UNIQUE_CONSTRAINT,
})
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

  @OneToMany(() => SiteCleaner, (sc) => sc.cleaner)
  sitesAssigned = new Collection<SiteCleaner>(this);

  @Property({ type: 'timestamptz', nullable: true })
  endedAt: Date | null;

  @ManyToOne(() => User, { nullable: true })
  endedBy: Ref<User> | null;

  @ManyToOne(() => User, { nullable: true })
  createdBy!: Ref<User> | null;

  @OneToOne(() => Asset, { nullable: true })
  image: Ref<Asset> | null;

  @OneToOne(() => Cleaner, (c) => c.user, { nullable: true })
  cleaner: Ref<Cleaner> | null;

  @OneToOne(() => CustomerUser, (c) => c.user, { nullable: true })
  customerUser: Ref<CustomerUser> | null;

  @OneToOne(() => Manager, (c) => c.user, { nullable: true })
  manager: Ref<Manager> | null;
}
