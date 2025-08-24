import { AppConfig } from '@/configuration/config';
import { AuthMode, User } from '@/entities';
import { EntityManager } from '@mikro-orm/postgresql';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { hashSync } from 'bcrypt';

export const ensureAdminSeed = async (
  _em: EntityManager,
  config: ConfigService<AppConfig, true>,
) => {
  try {
    const em = _em.fork();
    const adminEmail = config.get('admin.email', { infer: true });
    const adminPassword = config.get('admin.password', { infer: true });

    const existingAdmin = await em.find(User, {
      isAdmin: true,
    });

    if (
      (Array.isArray(existingAdmin) && existingAdmin.length > 1) ||
      existingAdmin[0].email !== adminEmail
    ) {
      Logger.error('Error in seeding admin ', 'Admin Seed');
      process.exit(1);
    }

    if (!existingAdmin) {
      Logger.log('Seeding admin user...');
      const newAdmin = em.create(User, {
        fullName: 'Admin',
        email: adminEmail,
        authMode: AuthMode.PASSWORD,
        password: hashPassword(adminPassword),
        isAdmin: true,
      });
      await em.persistAndFlush(newAdmin);
      return;
    }
    Logger.log('Admin user already exists, skipping seed.');

    function hashPassword(password: string): string {
      const salt = config.get('bcryptSalt', { infer: true });
      return hashSync(password, salt);
    }
  } catch (error) {
    Logger.error('Error seeding admin user:', error);
    return false;
  }
};
