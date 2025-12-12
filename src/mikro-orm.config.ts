import { Migrator } from '@mikro-orm/migrations';
import { defineConfig } from '@mikro-orm/postgresql';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { SoftDeleteHandler } from './common/softdelete';

dotenv.config();

export default defineConfig({
  name: 'db',
  dbName: 'cmsdb',
  entities: ['dist/**/*.entity.js'],
  entitiesTs: ['src/**/*.entity.ts'],
  clientUrl: process.env.DB_URL,
  ignoreUndefinedInQuery: true,
  debug: process.env.NODE_ENV !== 'production',
  migrations: {
    path: path.join(__dirname, '..', 'dist', 'migrations'),
    pathTs: path.join(__dirname, 'migrations'),
    allOrNothing: true,
    transactional: true,
  },
  seeder: {
    path: path.join(__dirname, '..', 'dist', 'seeders'),
    pathTs: path.join(__dirname, 'seeders'),
    defaultSeeder: 'DatabaseSeeder',
    glob: '!(*.d).{js,ts}',
    emit: 'ts',
  },
  extensions: [Migrator, SoftDeleteHandler],
});
