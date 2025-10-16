import { Migration } from '@mikro-orm/migrations';

export class Migration20251016135201_relation_id extends Migration {
  override async up(): Promise<void> {
    this.addSql(`alter table "site" drop column "customer_id";`);

    this.addSql(
      `alter table "job" drop column "site_id", drop column "created_by_id", drop column "assigned_to_id";`,
    );

    this.addSql(
      `alter table "customer_user" drop column "customer_id", drop column "created_by_id";`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "site" add column "customer_id" varchar(255) not null;`,
    );

    this.addSql(
      `alter table "job" add column "site_id" varchar(255) null, add column "created_by_id" varchar(255) not null, add column "assigned_to_id" varchar(255) null;`,
    );

    this.addSql(
      `alter table "customer_user" add column "customer_id" varchar(255) not null, add column "created_by_id" varchar(255) not null;`,
    );
  }
}
