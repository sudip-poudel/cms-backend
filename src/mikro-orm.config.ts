import { Migrator } from '@mikro-orm/migrations';
import { defineConfig } from '@mikro-orm/postgresql';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export default defineConfig({
  dbName: 'renthubnest',
  entities: ['dist/**/*.entity.js'],
  entitiesTs: ['src/**/*.entity.ts'],
  clientUrl: process.env.DB_URL,
  ignoreUndefinedInQuery: true,
  debug: true,
  migrations: {
    path: path.join(__dirname, '..', 'dist', 'migrations'),
    pathTs: path.join(__dirname, 'migrations'),
    allOrNothing: true,
    transactional: true,
  },
  seeder: {
    path: path.join(__dirname, 'seeders'),
    pathTs: undefined,
    defaultSeeder: 'DatabaseSeeder',
    glob: '!(*.d).{js,ts}',
    emit: 'ts',
  },
  extensions: [Migrator],
});
