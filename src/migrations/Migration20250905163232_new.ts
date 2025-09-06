import { Migration } from '@mikro-orm/migrations';

export class Migration20250905163232_new extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table "scope_of_work" drop constraint "scope_of_work_sow_group_id_foreign";`,
    );

    this.addSql(
      `alter table "scope_of_work" add column "created_by_id" uuid not null;`,
    );
    this.addSql(
      `alter table "scope_of_work" alter column "sow_group_id" drop default;`,
    );
    this.addSql(
      `alter table "scope_of_work" alter column "sow_group_id" type uuid using ("sow_group_id"::text::uuid);`,
    );
    this.addSql(
      `alter table "scope_of_work" alter column "sow_group_id" drop not null;`,
    );
    this.addSql(
      `alter table "scope_of_work" add constraint "scope_of_work_created_by_id_foreign" foreign key ("created_by_id") references "user" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "scope_of_work" add constraint "scope_of_work_sow_group_id_foreign" foreign key ("sow_group_id") references "sowgroup" ("id") on update cascade on delete set null;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "scope_of_work" drop constraint "scope_of_work_created_by_id_foreign";`,
    );
    this.addSql(
      `alter table "scope_of_work" drop constraint "scope_of_work_sow_group_id_foreign";`,
    );

    this.addSql(`alter table "scope_of_work" drop column "created_by_id";`);

    this.addSql(
      `alter table "scope_of_work" alter column "sow_group_id" drop default;`,
    );
    this.addSql(
      `alter table "scope_of_work" alter column "sow_group_id" type uuid using ("sow_group_id"::text::uuid);`,
    );
    this.addSql(
      `alter table "scope_of_work" alter column "sow_group_id" set not null;`,
    );
    this.addSql(
      `alter table "scope_of_work" add constraint "scope_of_work_sow_group_id_foreign" foreign key ("sow_group_id") references "sowgroup" ("id") on update cascade;`,
    );
  }
}
