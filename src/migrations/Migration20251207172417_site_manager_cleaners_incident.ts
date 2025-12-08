import { Migration } from '@mikro-orm/migrations';

export class Migration20251207172417_site_manager_cleaners_incident extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table "site_cleaner" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "site_id" uuid not null, "cleaner_id" uuid not null, constraint "site_cleaner_pkey" primary key ("id"));`,
    );
    this.addSql(
      `alter table "site_cleaner" add constraint "site_cleaner_site_id_cleaner_id_unique" unique ("site_id", "cleaner_id");`,
    );

    this.addSql(
      `create table "incident_report" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "title" varchar(255) not null, "description" varchar(255) null, "site_id" uuid not null, "reported_by_id" uuid null, constraint "incident_report_pkey" primary key ("id"));`,
    );
    this.addSql(
      `alter table "incident_report" add constraint "incident_report_reported_by_id_unique" unique ("reported_by_id");`,
    );

    this.addSql(
      `create table "site_manager" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "site_id" uuid not null, "manager_id" uuid not null, constraint "site_manager_pkey" primary key ("id"));`,
    );
    this.addSql(
      `alter table "site_manager" add constraint "site_manager_site_id_manager_id_unique" unique ("site_id", "manager_id");`,
    );

    this.addSql(
      `alter table "site_cleaner" add constraint "site_cleaner_site_id_foreign" foreign key ("site_id") references "site" ("id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "site_cleaner" add constraint "site_cleaner_cleaner_id_foreign" foreign key ("cleaner_id") references "user" ("id") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "incident_report" add constraint "incident_report_site_id_foreign" foreign key ("site_id") references "site" ("id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "incident_report" add constraint "incident_report_reported_by_id_foreign" foreign key ("reported_by_id") references "user" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter table "site_manager" add constraint "site_manager_site_id_foreign" foreign key ("site_id") references "site" ("id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "site_manager" add constraint "site_manager_manager_id_foreign" foreign key ("manager_id") references "customer_user" ("id") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "job" drop constraint if exists "job_status_check";`,
    );

    this.addSql(
      `alter table "job" add constraint "job_status_check" check("status" in ('Scheduled','scheduled', 'In Progress', 'Completed', 'Cancelled'));`,
    );

    this.addSql(
      `update "job" set "status" = 'Scheduled' where "status" = 'scheduled';`,
    );

    this.addSql(
      `alter table "job" drop constraint if exists "job_status_check";`,
    );

    this.addSql(
      `alter table "job" add constraint "job_status_check" check("status" in ('Scheduled', 'In Progress', 'Completed', 'Cancelled'));`,
    );

    this.addSql(
      `alter table "asset" add column "incident_report_id" uuid null;`,
    );
    this.addSql(
      `alter table "asset" add constraint "asset_incident_report_id_foreign" foreign key ("incident_report_id") references "incident_report" ("id") on update cascade on delete set null;`,
    );

    this.addSql(
      `alter type "asset_for" add value if not exists 'incident_report' after 'checklist_sow';`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "asset" drop constraint "asset_incident_report_id_foreign";`,
    );

    this.addSql(`drop table if exists "site_cleaner" cascade;`);

    this.addSql(`drop table if exists "incident_report" cascade;`);

    this.addSql(`drop table if exists "site_manager" cascade;`);

    this.addSql(
      `alter table "job" drop constraint if exists "job_status_check";`,
    );

    this.addSql(
      `alter table "job" add constraint "job_status_check" check("status" in ('scheduled', 'In Progress', 'Completed', 'Cancelled'));`,
    );

    this.addSql(`alter table "asset" drop column "incident_report_id";`);
  }
}
