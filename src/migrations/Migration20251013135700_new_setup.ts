import { Migration } from '@mikro-orm/migrations';

export class Migration20251013135700_new_setup extends Migration {
  override async up(): Promise<void> {
    this.addSql(`create type "auth_mode" as enum ('password', 'otp');`);
    this.addSql(`create type "user_role" as enum ('admin', 'staff');`);
    this.addSql(
      `create type "asset_type" as enum ('image', 'video', 'document', 'other');`,
    );
    this.addSql(`create type "asset_for" as enum ('user', 'checklist_sow');`);
    this.addSql(
      `create table "sowgroup" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "title" varchar(255) not null, "description" varchar(255) null, constraint "sowgroup_pkey" primary key ("id"));`,
    );

    this.addSql(
      `create table "user" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "full_name" text not null, "email" text not null, "auth_mode" "auth_mode" not null default 'otp', "password" varchar(255) null, "role" "user_role" not null, "image_id" uuid null, constraint "user_pkey" primary key ("id"));`,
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
      `create table "scope_of_work" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "title" varchar(255) not null, "description" varchar(255) null, "sow_group_id" uuid null, "created_by_id" uuid not null, constraint "scope_of_work_pkey" primary key ("id"));`,
    );

    this.addSql(
      `create table "location" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "line_one" varchar(255) not null, "line_two" varchar(255) null, "city" varchar(255) not null, "state" varchar(255) not null, "postcode" varchar(255) not null, "place_id" varchar(255) null, "latitude" double precision not null default 0, "longitude" double precision not null default 0, "tolorable_radius" int not null default 100, constraint "location_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "location_deleted_at_index" on "location" ("deleted_at");`,
    );

    this.addSql(
      `create table "customer" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "name" varchar(255) not null, "email" varchar(255) null, "created_by_id" uuid not null, constraint "customer_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "customer_deleted_at_index" on "customer" ("deleted_at");`,
    );

    this.addSql(
      `create table "site" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "title" varchar(255) not null, "description" varchar(255) null, "location_id" uuid null, "customerId" uuid not null, "customer_id" varchar(255) not null, "created_by_id" uuid not null, constraint "site_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "site_deleted_at_index" on "site" ("deleted_at");`,
    );
    this.addSql(
      `alter table "site" add constraint "site_location_id_unique" unique ("location_id");`,
    );

    this.addSql(
      `create table "job" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "title" varchar(255) not null, "description" varchar(255) null, "job_number" serial, "status" text check ("status" in ('scheduled', 'In Progress', 'Completed', 'Cancelled')) not null default 'scheduled', "siteId" uuid null, "site_id" varchar(255) null, "start_at" timestamptz not null, "createdById" uuid not null, "created_by_id" varchar(255) not null, "assignedToId" uuid null, "assigned_to_id" varchar(255) null, "ended_at" timestamptz null, "ended_by_id" uuid null, constraint "job_pkey" primary key ("id"));`,
    );
    this.addSql(`create index "job_deleted_at_index" on "job" ("deleted_at");`);

    this.addSql(
      `create table "checklist" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "status" text check ("status" in ('Pending', 'Ongoing', 'Completed', 'Cancelled')) not null default 'Pending', "remarks" varchar(255) null, "scope_of_work_id" uuid not null, "job_id" uuid not null, constraint "checklist_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "checklist_deleted_at_index" on "checklist" ("deleted_at");`,
    );

    this.addSql(
      `create table "asset" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "name" varchar(255) not null, "url" varchar(255) not null, "public_id" varchar(255) not null, "asset_type" "asset_type" not null, "asset_for" "asset_for" not null, "user_id" uuid null, "checklist_sow_id" uuid null, constraint "asset_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "asset_deleted_at_index" on "asset" ("deleted_at");`,
    );

    this.addSql(
      `create table "customer_user" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "full_name" varchar(255) not null, "email" varchar(255) not null, "ended_by_id" uuid null, "ended_at" timestamptz null, "customerId" uuid not null, "customer_id" varchar(255) not null, "createdById" uuid not null, "created_by_id" varchar(255) not null, "image_id" uuid null, constraint "customer_user_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "customer_user_deleted_at_index" on "customer_user" ("deleted_at");`,
    );
    this.addSql(
      `alter table "customer_user" add constraint "customer_user_ended_by_id_unique" unique ("ended_by_id");`,
    );
    this.addSql(
      `alter table "customer_user" add constraint "customer_user_image_id_unique" unique ("image_id");`,
    );

    this.addSql(
      `alter table "user" add constraint "user_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "user" add constraint "user_image_id_foreign" foreign key ("image_id") references "asset" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter table "scope_of_work" add constraint "scope_of_work_sow_group_id_foreign" foreign key ("sow_group_id") references "sowgroup" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "scope_of_work" add constraint "scope_of_work_created_by_id_foreign" foreign key ("created_by_id") references "user" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "location" add constraint "location_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter table "customer" add constraint "customer_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "customer" add constraint "customer_created_by_id_foreign" foreign key ("created_by_id") references "user" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "site" add constraint "site_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "site" add constraint "site_location_id_foreign" foreign key ("location_id") references "location" ("id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "site" add constraint "site_customerId_foreign" foreign key ("customerId") references "customer" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "site" add constraint "site_created_by_id_foreign" foreign key ("created_by_id") references "user" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "job" add constraint "job_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "job" add constraint "job_siteId_foreign" foreign key ("siteId") references "site" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "job" add constraint "job_createdById_foreign" foreign key ("createdById") references "user" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "job" add constraint "job_assignedToId_foreign" foreign key ("assignedToId") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "job" add constraint "job_ended_by_id_foreign" foreign key ("ended_by_id") references "user" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter table "checklist" add constraint "checklist_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "checklist" add constraint "checklist_scope_of_work_id_foreign" foreign key ("scope_of_work_id") references "scope_of_work" ("id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "checklist" add constraint "checklist_job_id_foreign" foreign key ("job_id") references "job" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "asset" add constraint "asset_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "asset" add constraint "asset_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "asset" add constraint "asset_checklist_sow_id_foreign" foreign key ("checklist_sow_id") references "checklist" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter table "customer_user" add constraint "customer_user_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "customer_user" add constraint "customer_user_ended_by_id_foreign" foreign key ("ended_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "customer_user" add constraint "customer_user_customerId_foreign" foreign key ("customerId") references "customer" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "customer_user" add constraint "customer_user_createdById_foreign" foreign key ("createdById") references "user" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "customer_user" add constraint "customer_user_image_id_foreign" foreign key ("image_id") references "asset" ("id") on update cascade on delete set null;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "scope_of_work" drop constraint "scope_of_work_sow_group_id_foreign";`,
    );

    this.addSql(
      `alter table "user" drop constraint "user_deleted_by_id_foreign";`,
    );

    this.addSql(
      `alter table "scope_of_work" drop constraint "scope_of_work_created_by_id_foreign";`,
    );

    this.addSql(
      `alter table "location" drop constraint "location_deleted_by_id_foreign";`,
    );

    this.addSql(
      `alter table "customer" drop constraint "customer_deleted_by_id_foreign";`,
    );

    this.addSql(
      `alter table "customer" drop constraint "customer_created_by_id_foreign";`,
    );

    this.addSql(
      `alter table "site" drop constraint "site_deleted_by_id_foreign";`,
    );

    this.addSql(
      `alter table "site" drop constraint "site_created_by_id_foreign";`,
    );

    this.addSql(
      `alter table "job" drop constraint "job_deleted_by_id_foreign";`,
    );

    this.addSql(`alter table "job" drop constraint "job_createdById_foreign";`);

    this.addSql(
      `alter table "job" drop constraint "job_assignedToId_foreign";`,
    );

    this.addSql(`alter table "job" drop constraint "job_ended_by_id_foreign";`);

    this.addSql(
      `alter table "checklist" drop constraint "checklist_deleted_by_id_foreign";`,
    );

    this.addSql(
      `alter table "asset" drop constraint "asset_deleted_by_id_foreign";`,
    );

    this.addSql(`alter table "asset" drop constraint "asset_user_id_foreign";`);

    this.addSql(
      `alter table "customer_user" drop constraint "customer_user_deleted_by_id_foreign";`,
    );

    this.addSql(
      `alter table "customer_user" drop constraint "customer_user_ended_by_id_foreign";`,
    );

    this.addSql(
      `alter table "customer_user" drop constraint "customer_user_createdById_foreign";`,
    );

    this.addSql(
      `alter table "checklist" drop constraint "checklist_scope_of_work_id_foreign";`,
    );

    this.addSql(
      `alter table "site" drop constraint "site_location_id_foreign";`,
    );

    this.addSql(
      `alter table "site" drop constraint "site_customerId_foreign";`,
    );

    this.addSql(
      `alter table "customer_user" drop constraint "customer_user_customerId_foreign";`,
    );

    this.addSql(`alter table "job" drop constraint "job_siteId_foreign";`);

    this.addSql(
      `alter table "checklist" drop constraint "checklist_job_id_foreign";`,
    );

    this.addSql(
      `alter table "asset" drop constraint "asset_checklist_sow_id_foreign";`,
    );

    this.addSql(`alter table "user" drop constraint "user_image_id_foreign";`);

    this.addSql(
      `alter table "customer_user" drop constraint "customer_user_image_id_foreign";`,
    );

    this.addSql(`drop table if exists "sowgroup" cascade;`);

    this.addSql(`drop table if exists "user" cascade;`);

    this.addSql(`drop table if exists "scope_of_work" cascade;`);

    this.addSql(`drop table if exists "location" cascade;`);

    this.addSql(`drop table if exists "customer" cascade;`);

    this.addSql(`drop table if exists "site" cascade;`);

    this.addSql(`drop table if exists "job" cascade;`);

    this.addSql(`drop table if exists "checklist" cascade;`);

    this.addSql(`drop table if exists "asset" cascade;`);

    this.addSql(`drop table if exists "customer_user" cascade;`);

    this.addSql(`drop type "auth_mode";`);
    this.addSql(`drop type "user_role";`);
    this.addSql(`drop type "asset_type";`);
    this.addSql(`drop type "asset_for";`);
  }
}
