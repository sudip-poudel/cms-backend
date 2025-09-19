import { Migration } from '@mikro-orm/migrations';

export class Migration20250917193322_job_changed extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table "asset" drop constraint "asset_checklist_sow_id_foreign";`,
    );

    this.addSql(`drop table if exists "check_list_sows" cascade;`);

    this.addSql(
      `alter table "checklist" drop constraint "checklist_created_by_id_foreign";`,
    );

    this.addSql(
      `alter table "job" add column "status" text check ("status" in ('scheduled', 'In Progress', 'Completed', 'Cancelled')) not null default 'scheduled', add column "assigned_to_id" uuid null;`,
    );
    this.addSql(
      `alter table "job" add constraint "job_assigned_to_id_foreign" foreign key ("assigned_to_id") references "staff" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter table "checklist" drop constraint "checklist_job_id_unique";`,
    );
    this.addSql(`alter table "checklist" drop column "name";`);

    this.addSql(
      `alter table "checklist" add column "status" text check ("status" in ('Pending', 'Ongoing', 'Completed', 'Cancelled')) not null default 'Pending', add column "remarks" varchar(255) null;`,
    );
    this.addSql(
      `alter table "checklist" rename column "created_by_id" to "scope_of_work_id";`,
    );
    this.addSql(
      `alter table "checklist" add constraint "checklist_scope_of_work_id_foreign" foreign key ("scope_of_work_id") references "scope_of_work" ("id") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "asset" add constraint "asset_checklist_sow_id_foreign" foreign key ("checklist_sow_id") references "checklist" ("id") on update cascade on delete set null;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `create table "check_list_sows" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "checklist_id" uuid not null, "status" text check ("status" in ('Pending', 'In Progress', 'Completed', 'Cancelled')) not null default 'Pending', "scope_of_work_id" uuid not null, constraint "check_list_sows_pkey" primary key ("id"));`,
    );

    this.addSql(
      `alter table "check_list_sows" add constraint "check_list_sows_checklist_id_foreign" foreign key ("checklist_id") references "checklist" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "check_list_sows" add constraint "check_list_sows_scope_of_work_id_foreign" foreign key ("scope_of_work_id") references "scope_of_work" ("id") on update cascade;`,
    );

    this.addSql(
      `alter table "job" drop constraint "job_assigned_to_id_foreign";`,
    );

    this.addSql(
      `alter table "checklist" drop constraint "checklist_scope_of_work_id_foreign";`,
    );

    this.addSql(
      `alter table "asset" drop constraint "asset_checklist_sow_id_foreign";`,
    );

    this.addSql(
      `alter table "job" drop column "status", drop column "assigned_to_id";`,
    );

    this.addSql(
      `alter table "checklist" drop column "status", drop column "remarks";`,
    );

    this.addSql(
      `alter table "checklist" add column "name" varchar(255) not null;`,
    );
    this.addSql(
      `alter table "checklist" rename column "scope_of_work_id" to "created_by_id";`,
    );
    this.addSql(
      `alter table "checklist" add constraint "checklist_created_by_id_foreign" foreign key ("created_by_id") references "user" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "checklist" add constraint "checklist_job_id_unique" unique ("job_id");`,
    );

    this.addSql(
      `alter table "asset" add constraint "asset_checklist_sow_id_foreign" foreign key ("checklist_sow_id") references "check_list_sows" ("id") on update cascade on delete set null;`,
    );
  }
}
