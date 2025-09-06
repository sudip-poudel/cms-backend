import { Migration } from '@mikro-orm/migrations';

export class Migration20250905164119_new extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table "location" drop constraint "location_site_id_foreign";`,
    );

    this.addSql(
      `alter table "location" drop constraint "location_site_id_unique";`,
    );
    this.addSql(`alter table "location" drop column "site_id";`);

    this.addSql(`alter table "site" add column "location_id" uuid not null;`);
    this.addSql(
      `alter table "site" add constraint "site_location_id_foreign" foreign key ("location_id") references "location" ("id") on update cascade;`,
    );
    this.addSql(
      `alter table "site" add constraint "site_location_id_unique" unique ("location_id");`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "site" drop constraint "site_location_id_foreign";`,
    );

    this.addSql(
      `alter table "site" drop constraint "site_location_id_unique";`,
    );
    this.addSql(`alter table "site" drop column "location_id";`);

    this.addSql(`alter table "location" add column "site_id" uuid null;`);
    this.addSql(
      `alter table "location" add constraint "location_site_id_foreign" foreign key ("site_id") references "site" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "location" add constraint "location_site_id_unique" unique ("site_id");`,
    );
  }
}
