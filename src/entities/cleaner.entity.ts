import {
  Collection,
  Entity,
  OneToMany,
  OneToOne,
  Ref,
} from '@mikro-orm/postgresql';
import { SiteCleaner } from './siteCleaner.entity';
import { SoftDeletableEntity } from './softDeletable.entity';
import { User } from './user.entity';

@Entity()
export class Cleaner extends SoftDeletableEntity {
  @OneToOne(() => User, { owner: true })
  user: Ref<User>;

  @OneToMany(() => SiteCleaner, (s) => s.cleaner)
  assignedSites = new Collection<SiteCleaner>(this);
}
