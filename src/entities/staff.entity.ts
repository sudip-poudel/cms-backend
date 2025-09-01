import {
  Collection,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  Property,
  Rel,
  Unique,
} from '@mikro-orm/postgresql';
import { User } from './user.entity';
import { Permission } from '@/types/permission';
import { Site } from './site.entity';
import { SoftDeletableEntity } from './softDeletable.entity';

@Entity()
export class Staff extends SoftDeletableEntity {
  @ManyToOne(() => User)
  createdBy!: Rel<User>;

  @OneToOne(() => User, { nullable: true })
  endedBy!: Rel<User> | null;

  @Property({ type: 'timestamptz', nullable: true })
  endedAt: Date | null;

  @OneToMany(() => Site, (s) => s.belongsTo)
  sites = new Collection<Site>(this);

  @ManyToOne(() => User)
  @Unique() // for now one staff one user
  user!: Rel<User>;

  @Property({ type: 'json' })
  permissions!: Permission[];
}
