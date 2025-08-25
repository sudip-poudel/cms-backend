import { Injectable } from '@nestjs/common';
import { assign, EntityManager } from '@mikro-orm/core';
import { CreateManagerDto, UpdateManagerDto } from './dto/user.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { Staff } from '@/entities/staff.entity';
import { PermissionAction, PermissionRecource } from '@/types/permission';

@Injectable()
export class UserService {
  constructor(private em: EntityManager) {}

  async createManager(createdByuserId: string, data: CreateManagerDto) {
    const manager = this.em.create(Staff, {
      user: {
        fullName: data.fullName,
        email: data.email,
        authMode: data.authMode,
      },
      createdBy: createdByuserId,
      permissions: {
        action: [PermissionAction.VIEW, PermissionAction.EDIT],
        recource: PermissionRecource.MANAGER,
      },
    });
    await this.em.flush();
    return manager;
  }

  async updateManager(managerId: string, data: UpdateManagerDto) {
    const manager = await this.em.findOne(
      Staff,
      { id: managerId },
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
  }
}
