import { Entity, Enum, ManyToOne, Property, Ref } from '@mikro-orm/postgresql';
import { User } from './user.entity';
import { SoftDeletableEntity } from './softDeletable.entity';
import { Checklist } from './checklist.entity';
import { IncidentReport } from './incident.entity';

export enum AssetType {
  IMAGE = 'image',
  VIDEO = 'video',
  DOCUMENT = 'document',
  OTHER = 'other',
}

export enum AssetFor {
  USER = 'user',
  CHECKLIST_SOW = 'checklist_sow',
  INCIDENT_REPORT = 'incident_report',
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
  user: Ref<User> | null;

  @ManyToOne(() => Checklist, { nullable: true })
  checklistSow: Ref<Checklist> | null;

  @ManyToOne(() => IncidentReport, { nullable: true })
  incidentReport: Ref<IncidentReport> | null;
}
