import { Migration } from '@mikro-orm/migrations';

export class Migration20250901154546_softdeleteasset extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table "asset" add column "deleted_at" timestamptz null, add column "deleted_by_id" uuid null;`,
    );
    this.addSql(
      `alter table "asset" add constraint "asset_deleted_by_id_foreign" foreign key ("deleted_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `create index "asset_deleted_at_index" on "asset" ("deleted_at");`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "asset" drop constraint "asset_deleted_by_id_foreign";`,
    );

    this.addSql(`drop index "asset_deleted_at_index";`);
    this.addSql(
      `alter table "asset" drop column "deleted_at", drop column "deleted_by_id";`,
    );
  }
}
