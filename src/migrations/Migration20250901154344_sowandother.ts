import { Migration } from '@mikro-orm/migrations';

export class Migration20250901154344_sowandother extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table "sowgroup" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "title" varchar(255) not null, "description" varchar(255) null, constraint "sowgroup_pkey" primary key ("id"));`,
    );

    this.addSql(
      `create table "scope_of_work" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "title" varchar(255) not null, "description" varchar(255) null, "sow_group_id" uuid not null, constraint "scope_of_work_pkey" primary key ("id"));`,
    );

    this.addSql(
      `create table "site" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "title" varchar(255) not null, "description" varchar(255) null, "belongs_to_id" uuid not null, "created_by_id" uuid not null, constraint "site_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "site_deleted_at_index" on "site" ("deleted_at");`,
    );

    this.addSql(
      `create table "location" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "line_one" varchar(255) not null, "line_two" varchar(255) null, "city" varchar(255) not null, "state" varchar(255) not null, "postcode" varchar(255) not null, "place_id" varchar(255) null, "latitude" varchar(255) null, "longitude" varchar(255) null, "tolorable_radius" int not null default 100, "site_id" uuid null, constraint "location_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "location_deleted_at_index" on "location" ("deleted_at");`,
    );
    this.addSql(
      `alter table "location" add constraint "location_site_id_unique" unique ("site_id");`,
    );

    this.addSql(
      `create table "job" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "title" varchar(255) not null, "description" varchar(255) null, "job_number" int not null default 0, "site_id" uuid null, "start_at" timestamptz not null, "created_by_id" uuid not null, "ended_at" timestamptz null, "ended_by_id" uuid null, constraint "job_pkey" primary key ("id"));`,
    );
    this.addSql(`create index "job_deleted_at_index" on "job" ("deleted_at");`);
    this.addSql(
      `alter table "job" add constraint "job_site_id_unique" unique ("site_id");`,
    );

    this.addSql(
      `create table "checklist" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "deleted_by_id" uuid null, "name" varchar(255) not null, "created_by_id" uuid not null, "job_id" uuid not null, constraint "checklist_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "checklist_deleted_at_index" on "checklist" ("deleted_at");`,
    );
    this.addSql(
      `alter table "checklist" add constraint "checklist_job_id_unique" unique ("job_id");`,
    );

    this.addSql(
      `create table "check_list_sows" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "checklist_id" uuid not null, "status" text check ("status" in ('Pending', 'In Progress', 'Completed', 'Cancelled')) not null default 'Pending', "scope_of_work_id" uuid not null, constraint "check_list_sows_pkey" primary key ("id"));`,
    );

    this.addSql(
      `alter table "scope_of_work" add constraint "scope_of_work_sow_group_id_foreign" foreign key ("sow_group_id") references "sowgroup" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "site" add constraint "site_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "site" add constraint "site_belongs_to_id_foreign" foreign key ("belongs_to_id") references "staff" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "site" add constraint "site_created_by_id_foreign" foreign key ("created_by_id") references "user" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "location" add constraint "location_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "location" add constraint "location_site_id_foreign" foreign key ("site_id") references "site" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter table "job" add constraint "job_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "job" add constraint "job_site_id_foreign" foreign key ("site_id") references "site" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "job" add constraint "job_created_by_id_foreign" foreign key ("created_by_id") references "user" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "job" add constraint "job_ended_by_id_foreign" foreign key ("ended_by_id") references "user" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter table "checklist" add constraint "checklist_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "checklist" add constraint "checklist_created_by_id_foreign" foreign key ("created_by_id") references "user" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "checklist" add constraint "checklist_job_id_foreign" foreign key ("job_id") references "job" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "check_list_sows" add constraint "check_list_sows_checklist_id_foreign" foreign key ("checklist_id") references "checklist" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "check_list_sows" add constraint "check_list_sows_scope_of_work_id_foreign" foreign key ("scope_of_work_id") references "scope_of_work" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "asset" drop constraint "asset_deleted_by_id_foreign";`,
    );

    this.addSql(`drop index "asset_deleted_at_index";`);
    this.addSql(`alter table "asset" drop column "deleted_at";`);

    this.addSql(
      `alter table "asset" rename column "deleted_by_id" to "checklist_sow_id";`,
    );
    this.addSql(
      `alter table "asset" add constraint "asset_checklist_sow_id_foreign" foreign key ("checklist_sow_id") references "check_list_sows" ("id") on update cascade on delete set null;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "scope_of_work" drop constraint "scope_of_work_sow_group_id_foreign";`,
    );

    this.addSql(
      `alter table "check_list_sows" drop constraint "check_list_sows_scope_of_work_id_foreign";`,
    );

    this.addSql(
      `alter table "location" drop constraint "location_site_id_foreign";`,
    );

    this.addSql(`alter table "job" drop constraint "job_site_id_foreign";`);

    this.addSql(
      `alter table "checklist" drop constraint "checklist_job_id_foreign";`,
    );

    this.addSql(
      `alter table "check_list_sows" drop constraint "check_list_sows_checklist_id_foreign";`,
    );

    this.addSql(
      `alter table "asset" drop constraint "asset_checklist_sow_id_foreign";`,
    );

    this.addSql(`drop table if exists "sowgroup" cascade;`);

    this.addSql(`drop table if exists "scope_of_work" cascade;`);

    this.addSql(`drop table if exists "site" cascade;`);

    this.addSql(`drop table if exists "location" cascade;`);

    this.addSql(`drop table if exists "job" cascade;`);

    this.addSql(`drop table if exists "checklist" cascade;`);

    this.addSql(`drop table if exists "check_list_sows" cascade;`);

    this.addSql(
      `alter table "asset" add column "deleted_at" timestamptz null;`,
    );
    this.addSql(
      `alter table "asset" rename column "checklist_sow_id" to "deleted_by_id";`,
    );
    this.addSql(
      `alter table "asset" add constraint "asset_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `create index "asset_deleted_at_index" on "asset" ("deleted_at");`,
    );
  }
}
