import { Entity, OneToOne, Opt, Property, Rel } from '@mikro-orm/postgresql';
import { Site } from './site.entity';
import { SoftDeletableEntity } from './softDeletable.entity';

@Entity()
export class Location extends SoftDeletableEntity {
  @Property({ type: String })
  lineOne!: string;

  @Property({ type: String, nullable: true })
  lineTwo?: string | null;

  @Property({ type: String })
  city!: string;

  @Property({ type: String })
  state!: string;

  @Property({ type: String })
  postcode!: string;

  @Property({ type: String, nullable: true })
  placeId?: string;

  @Property({ type: 'double', default: 0 })
  latitude: number;

  @Property({ type: 'double', default: 0 })
  longitude: number;

  @Property({ type: Number, default: 100 })
  tolorableRadius: number & Opt = 100; // in meters

  @OneToOne(() => Site, (s) => s.location, { owner: false, nullable: true })
  site: Rel<Site> | null;
}
