import { Migration } from '@mikro-orm/migrations';

export class Migration20250828194024_init extends Migration {
  override async up(): Promise<void> {
    this.addSql(`create type "auth_mode" as enum ('password', 'otp');`);
    this.addSql(
      `create type "asset_type" as enum ('image', 'video', 'document', 'other');`,
    );
    this.addSql(`create type "asset_for" as enum ('user');`);
    this.addSql(
      `create table "user" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "full_name" text not null, "email" text not null, "auth_mode" "auth_mode" not null default 'password', "password" varchar(255) null, "image_id" uuid null, constraint "user_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "user_deleted_at_index" on "user" ("deleted_at");`,
    );
    this.addSql(
      `alter table "user" add constraint "user_email_unique" unique ("email");`,
    );
    this.addSql(
      `alter table "user" add constraint "user_image_id_unique" unique ("image_id");`,
    );

    this.addSql(
      `create table "staff" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "created_by_id" uuid not null, "ended_by_id" uuid null, "ended_at" timestamptz null, "user_id" uuid not null, "permissions" jsonb not null, constraint "staff_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "staff_deleted_at_index" on "staff" ("deleted_at");`,
    );
    this.addSql(
      `alter table "staff" add constraint "staff_ended_by_id_unique" unique ("ended_by_id");`,
    );
    this.addSql(
      `alter table "staff" add constraint "staff_user_id_unique" unique ("user_id");`,
    );

    this.addSql(
      `create table "asset" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "name" varchar(255) not null, "url" varchar(255) not null, "public_id" varchar(255) not null, "asset_type" "asset_type" not null, "asset_for" "asset_for" not null, "user_id" uuid null, constraint "asset_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "asset_deleted_at_index" on "asset" ("deleted_at");`,
    );

    this.addSql(
      `alter table "user" add constraint "user_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "user" add constraint "user_image_id_foreign" foreign key ("image_id") references "asset" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter table "staff" add constraint "staff_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "staff" add constraint "staff_created_by_id_foreign" foreign key ("created_by_id") references "user" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "staff" add constraint "staff_ended_by_id_foreign" foreign key ("ended_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "staff" add constraint "staff_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "asset" add constraint "asset_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "asset" add constraint "asset_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete set null;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "user" drop constraint "user_deleted_by_id_foreign";`,
    );

    this.addSql(
      `alter table "staff" drop constraint "staff_deleted_by_id_foreign";`,
    );

    this.addSql(
      `alter table "staff" drop constraint "staff_created_by_id_foreign";`,
    );

    this.addSql(
      `alter table "staff" drop constraint "staff_ended_by_id_foreign";`,
    );

    this.addSql(`alter table "staff" drop constraint "staff_user_id_foreign";`);

    this.addSql(
      `alter table "asset" drop constraint "asset_deleted_by_id_foreign";`,
    );

    this.addSql(`alter table "asset" drop constraint "asset_user_id_foreign";`);

    this.addSql(`alter table "user" drop constraint "user_image_id_foreign";`);

    this.addSql(`drop table if exists "user" cascade;`);

    this.addSql(`drop table if exists "staff" cascade;`);

    this.addSql(`drop table if exists "asset" cascade;`);

    this.addSql(`drop type "auth_mode";`);
    this.addSql(`drop type "asset_type";`);
    this.addSql(`drop type "asset_for";`);
  }
}
