import { Migration } from '@mikro-orm/migrations';

export class Migration20250827141736_asset extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table "asset" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "name" varchar(255) not null, "url" varchar(255) not null, "public_id" varchar(255) not null, "asset_type" text check ("asset_type" in ('image', 'video', 'document', 'other')) not null, "asset_for" text check ("asset_for" in ('user')) not null, "user_id" uuid null, constraint "asset_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "asset_deleted_at_index" on "asset" ("deleted_at");`,
    );

    this.addSql(
      `alter table "asset" add constraint "asset_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete set null;`,
    );

    this.addSql(`alter table "user" add column "image_id" uuid null;`);
    this.addSql(
      `alter table "user" add constraint "user_image_id_foreign" foreign key ("image_id") references "asset" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "user" add constraint "user_image_id_unique" unique ("image_id");`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "user" drop constraint "user_image_id_foreign";`);

    this.addSql(`drop table if exists "asset" cascade;`);

    this.addSql(`alter table "user" drop constraint "user_image_id_unique";`);
    this.addSql(`alter table "user" drop column "image_id";`);
  }
}
