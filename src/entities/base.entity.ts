import { Opt, PrimaryKey, Property } from '@mikro-orm/postgresql';

export abstract class BaseEntity {
  @PrimaryKey({
    type: 'uuid',
    defaultRaw: 'gen_random_uuid()',
  })
  id!: string & Opt;

  @Property({ type: 'timestamp with time zone', onCreate: () => new Date() })
  createdAt: Date & Opt = new Date();

  @Property({ type: 'timestamp with time zone', onUpdate: () => new Date() })
  updatedAt: Date & Opt = new Date();
}
