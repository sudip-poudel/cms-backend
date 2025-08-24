import { Migration } from '@mikro-orm/migrations';

export class Migration20250824153221_init extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "general" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, constraint "general_pkey" primary key ("id"));`);
    this.addSql(`create index "general_deleted_at_index" on "general" ("deleted_at");`);

    this.addSql(`create table "manager" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, constraint "manager_pkey" primary key ("id"));`);
    this.addSql(`create index "manager_deleted_at_index" on "manager" ("deleted_at");`);

    this.addSql(`create table "user" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "full_name" text not null, "email" text not null, "auth_mode" text check ("auth_mode" in ('Otp', 'Password')) not null default 'Password', "password" varchar(255) null, "manager_id" uuid null, "general_id" uuid null, "is_admin" boolean not null default false, constraint "user_pkey" primary key ("id"));`);
    this.addSql(`create index "user_deleted_at_index" on "user" ("deleted_at");`);
    this.addSql(`alter table "user" add constraint "user_email_unique" unique ("email");`);
    this.addSql(`alter table "user" add constraint "user_manager_id_unique" unique ("manager_id");`);
    this.addSql(`alter table "user" add constraint "user_general_id_unique" unique ("general_id");`);

    this.addSql(`alter table "user" add constraint "user_manager_id_foreign" foreign key ("manager_id") references "manager" ("id") on update cascade on delete set null;`);
    this.addSql(`alter table "user" add constraint "user_general_id_foreign" foreign key ("general_id") references "general" ("id") on update cascade on delete set null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "user" drop constraint "user_general_id_foreign";`);

    this.addSql(`alter table "user" drop constraint "user_manager_id_foreign";`);

    this.addSql(`drop table if exists "general" cascade;`);

    this.addSql(`drop table if exists "manager" cascade;`);

    this.addSql(`drop table if exists "user" cascade;`);
  }

}
