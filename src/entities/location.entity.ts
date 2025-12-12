import { Embeddable, Opt, Property } from '@mikro-orm/postgresql';

@Embeddable()
export class Location {
  @Property({ type: String, nullable: true })
  postcode: string | null;

  @Property({ type: String, nullable: true })
  placeId: string | null;

  @Property({ type: 'double', default: 0 })
  latitude: number;

  @Property({ type: String })
  address: string;

  @Property({ type: 'double', default: 0 })
  longitude: number;

  @Property({ type: Number, default: 500 })
  tolerableRadius: number & Opt = 500; // in meters
}
