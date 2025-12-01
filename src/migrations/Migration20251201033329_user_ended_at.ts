import { Migration } from '@mikro-orm/migrations';

export class Migration20251201033329_user_ended_at extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table "user" add column "ended_at" timestamptz null, add column "ended_by_id" uuid null;`,
    );
    this.addSql(
      `alter table "user" add constraint "user_ended_by_id_foreign" foreign key ("ended_by_id") references "user" ("id") on update cascade on delete set null;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "user" drop constraint "user_ended_by_id_foreign";`,
    );

    this.addSql(
      `alter table "user" drop column "ended_at", drop column "ended_by_id";`,
    );
  }
}
