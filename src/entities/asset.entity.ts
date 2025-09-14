import { Entity, Enum, ManyToOne, Property, Rel } from '@mikro-orm/postgresql';
import { User } from './user.entity';
import { CheckListSows } from './checklistSow.entity';
import { SoftDeletableEntity } from './softDeletable.entity';

export enum AssetType {
  IMAGE = 'image',
  VIDEO = 'video',
  DOCUMENT = 'document',
  OTHER = 'other',
}

export enum AssetFor {
  USER = 'user',
  CHECKLIST_SOW = 'checklist_sow',
}

@Entity()
export class Asset extends SoftDeletableEntity {
  @Property()
  name!: string;

  @Property()
  url!: string;

  @Property()
  publicId!: string;

  @Enum({ items: () => AssetType, nativeEnumName: 'asset_type' })
  assetType!: AssetType;

  @Enum({ items: () => AssetFor, nativeEnumName: 'asset_for' })
  assetFor!: AssetFor;

  @ManyToOne(() => User, { nullable: true })
  user: Rel<User> | null;

  @ManyToOne(() => CheckListSows, { nullable: true })
  checklistSow: Rel<CheckListSows> | null;
}
