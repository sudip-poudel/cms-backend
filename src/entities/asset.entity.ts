import { Entity, Enum, ManyToOne, Property } from '@mikro-orm/postgresql';
import { User } from './user.entity';
import { BaseEntity } from './base.entity';

export enum AssetType {
  IMAGE = 'image',
  VIDEO = 'video',
  DOCUMENT = 'document',
  OTHER = 'other',
}

export enum AssetFor {
  USER = 'user',
}

@Entity()
export class Asset extends BaseEntity {
  @Property()
  name!: string;

  @Property()
  url!: string;

  @Property()
  publicId!: string;

  @Enum(() => AssetType)
  assetType!: AssetType;

  @Enum(() => AssetFor)
  assetFor!: AssetFor;

  @ManyToOne(() => User, { nullable: true })
  user: User | null;
}
