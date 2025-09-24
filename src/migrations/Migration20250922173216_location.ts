import { Migration } from '@mikro-orm/migrations';

export class Migration20250922173216_location extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table "site" drop constraint "site_location_id_foreign";`,
    );

    this.addSql(
      `alter table "location" alter column "latitude" type double precision using ("latitude"::double precision);`,
    );
    this.addSql(
      `alter table "location" alter column "latitude" set default 0;`,
    );
    this.addSql(`alter table "location" alter column "latitude" set not null;`);
    this.addSql(
      `alter table "location" alter column "longitude" type double precision using ("latitude"::double precision);`,
    );
    this.addSql(
      `alter table "location" alter column "longitude" set default 0;`,
    );
    this.addSql(
      `alter table "location" alter column "longitude" set not null;`,
    );

    this.addSql(`alter table "site" alter column "location_id" drop default;`);
    this.addSql(
      `alter table "site" alter column "location_id" type uuid using ("location_id"::text::uuid);`,
    );
    this.addSql(`alter table "site" alter column "location_id" drop not null;`);
    this.addSql(
      `alter table "site" add constraint "site_location_id_foreign" foreign key ("location_id") references "location" ("id") on update cascade on delete cascade;`,
    );
    this.addSql(`alter table "site" alter column "latitude" drop default`);
    this.addSql(`alter table "site" alter column "longitude" drop default`);
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "site" drop constraint "site_location_id_foreign";`,
    );

    this.addSql(`alter table "location" alter column "latitude" drop default;`);
    this.addSql(
      `alter table "location" alter column "latitude" type varchar(255) using ("latitude"::varchar(255));`,
    );
    this.addSql(
      `alter table "location" alter column "latitude" drop not null;`,
    );
    this.addSql(
      `alter table "location" alter column "longitude" drop default;`,
    );
    this.addSql(
      `alter table "location" alter column "longitude" type varchar(255) using ("longitude"::varchar(255));`,
    );
    this.addSql(
      `alter table "location" alter column "longitude" drop not null;`,
    );

    this.addSql(`alter table "site" alter column "location_id" drop default;`);
    this.addSql(
      `alter table "site" alter column "location_id" type uuid using ("location_id"::text::uuid);`,
    );
    this.addSql(`alter table "site" alter column "location_id" set not null;`);
    this.addSql(
      `alter table "site" add constraint "site_location_id_foreign" foreign key ("location_id") references "location" ("id") on update cascade;`,
    );
  }
}
