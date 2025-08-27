import { AppConfig } from '@/configuration/config';
import { AuthMode, User } from '@/entities';
import { Staff } from '@/entities/staff.entity';
import { PermissionAction, PermissionResource } from '@/types/permission';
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

    const existingAdmin = await em.findOne(User, {
      email: adminEmail,
    });

    if (!existingAdmin) {
      Logger.log('Seeding admin user...');
      const newUser = em.create(User, {
        fullName: 'Admin',
        email: adminEmail,
        authMode: AuthMode.PASSWORD,
        password: hashPassword(adminPassword),
      });
      await em.persistAndFlush(newUser);
      const newAdmin = em.create(Staff, {
        createdBy: newUser.id,
        permissions: {
          recource: PermissionResource.ADMIN,
          action: [PermissionAction.VIEW, PermissionAction.EDIT],
        },
        user: newUser,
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
    Logger.error('Error seeding admin user:', error, 'Admin Seed');
    return false;
  }
};
