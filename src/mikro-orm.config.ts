import { Migrator } from '@mikro-orm/migrations';
import { defineConfig } from '@mikro-orm/postgresql';
import dotenv from 'dotenv';
import path from 'path';
import { SoftDeleteHandler } from './common/softdelete';
import { TsMorphMetadataProvider } from '@mikro-orm/reflection';

dotenv.config();

export default defineConfig({
  name: 'db',
  metadataProvider: TsMorphMetadataProvider,
  entities: ['dist/**/*.entity.js'],
  entitiesTs: ['src/**/*.entity.ts'],
  clientUrl: process.env.DB_URL,
  ignoreUndefinedInQuery: true,
  debug: process.env.NODE_ENV !== 'production',
  driverOptions: {
    connection: {
      ssl: true,
    },
  },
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
