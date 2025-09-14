import { Migration } from '@mikro-orm/migrations';

export class Migration20250914151145_assetchecklistsow extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table "job" alter column "job_number" type int using ("job_number"::int);`,
    );
    this.addSql(`create sequence if not exists "job_job_number_seq";`);
    this.addSql(
      `select setval('job_job_number_seq', (select max("job_number") from "job"));`,
    );
    this.addSql(
      `alter table "job" alter column "job_number" set default nextval('job_job_number_seq');`,
    );

    this.addSql(
      `alter type "asset_for" add value if not exists 'checklist_sow' after 'user';`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "job" alter column "job_number" type int using ("job_number"::int);`,
    );
  }
}
