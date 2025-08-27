import { Injectable } from '@nestjs/common';
import { assign, EntityManager } from '@mikro-orm/core';
import {
  CreateGeneralDto,
  CreateManagerDto,
  UpdateGeneralDto,
  UpdateManagerDto,
} from './dto/user.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { Staff } from '@/entities/staff.entity';
import * as bcrypt from 'bcrypt';
import { PermissionAction, PermissionResource } from '@/types/permission';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '@/configuration/config';

@Injectable()
export class UserService {
  constructor(
    private em: EntityManager,
    private configService: ConfigService<AppConfig, true>,
  ) {}

  async createManager(createdByuserId: string, data: CreateManagerDto) {
    const manager = this.em.create(Staff, {
      user: {
        fullName: data.fullName,
        email: data.email,
        authMode: data.authMode,
        password: this.hashPassword(data.password),
      },
      createdBy: createdByuserId,
      permissions: {
        action: [PermissionAction.VIEW, PermissionAction.EDIT],
        recource: PermissionResource.MANAGER,
      },
    });
    await this.em.flush();
    return manager;
  }

  async updateManager(managerId: string, data: UpdateManagerDto) {
    const manager = await this.em.findOne(
      Staff,
      { id: managerId, permissions: { recource: PermissionResource.GENERAL } },
      { populate: ['user'] },
    );
    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }

    assign(
      manager,
      {
        user: {
          fullName: data.fullName,
          password: data.password,
        },
      },
      { ignoreUndefined: true },
    );
    await this.em.flush();

    return manager;
  }

  async createGeneral(createdByuserId: string, data: CreateGeneralDto) {
    const manager = this.em.create(Staff, {
      user: {
        fullName: data.fullName,
        email: data.email,
        authMode: data.authMode,
        password: this.hashPassword(data.password),
      },
      createdBy: createdByuserId,
      permissions: {
        action: [PermissionAction.VIEW, PermissionAction.EDIT],
        recource: PermissionResource.GENERAL,
      },
    });
    await this.em.flush();
    return manager;
  }

  async updateGeneral(generalId: string, data: UpdateGeneralDto) {
    const manager = await this.em.findOne(
      Staff,
      { id: generalId, permissions: { recource: PermissionResource.GENERAL } },
      { populate: ['user'] },
    );
    if (!manager) {
      throw new EntityNotFoundException('General');
    }

    assign(
      manager,
      {
        user: {
          fullName: data.fullName,
          password: data.password,
        },
      },
      { ignoreUndefined: true },
    );
    await this.em.flush();

    return manager;
  }

  private hashPassword(password: string): string {
    return bcrypt.hashSync(
      password,
      this.configService.get('bcryptSalt', { infer: true }),
    );
  }
}
