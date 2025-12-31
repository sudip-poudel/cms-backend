import { Entity, ManyToOne, Opt, Property, Ref } from '@mikro-orm/core';
import { Site } from './site.entity';
import { SoftDeletableEntity } from './softDeletable.entity';
import { CustomerUser } from './customerUser.entity';

@Entity()
export class JobRequest extends SoftDeletableEntity {
  @Property({ type: String })
  title!: string;

  @Property({ type: String, nullable: true })
  description: string | null;

  @ManyToOne(() => Site, { joinColumn: 'siteId' })
  site: Ref<Site>;

  @Property({ type: 'timestamptz' })
  startAt!: Date;

  @ManyToOne(() => CustomerUser, { joinColumn: 'requestedByUserId' })
  requestedBy!: Ref<CustomerUser>;

  @Property({ type: Boolean, default: false })
  isApproved: boolean & Opt;
}
