import { Migration } from '@mikro-orm/migrations';

export class Migration20250826043042_init extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table "user" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "full_name" text not null, "email" text not null, "auth_mode" text check ("auth_mode" in ('Otp', 'Password')) not null default 'Password', "password" varchar(255) null, constraint "user_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "user_deleted_at_index" on "user" ("deleted_at");`,
    );
    this.addSql(
      `alter table "user" add constraint "user_email_unique" unique ("email");`,
    );

    this.addSql(
      `create table "staff" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null, "updated_at" timestamptz not null, "deleted_at" timestamptz null, "created_by_id" uuid not null, "ended_by_id" uuid null, "ended_at" timestamptz null, "user_id" uuid not null, "permissions" jsonb not null, constraint "staff_pkey" primary key ("id"));`,
    );
    this.addSql(
      `create index "staff_deleted_at_index" on "staff" ("deleted_at");`,
    );
    this.addSql(
      `alter table "staff" add constraint "staff_created_by_id_unique" unique ("created_by_id");`,
    );
    this.addSql(
      `alter table "staff" add constraint "staff_ended_by_id_unique" unique ("ended_by_id");`,
    );
    this.addSql(
      `alter table "staff" add constraint "staff_user_id_unique" unique ("user_id");`,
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
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "staff" drop constraint "staff_created_by_id_foreign";`,
    );

    this.addSql(
      `alter table "staff" drop constraint "staff_ended_by_id_foreign";`,
    );

    this.addSql(`alter table "staff" drop constraint "staff_user_id_foreign";`);

    this.addSql(`drop table if exists "user" cascade;`);

    this.addSql(`drop table if exists "staff" cascade;`);
  }
}
