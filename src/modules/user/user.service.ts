import { Injectable } from '@nestjs/common';
import { assign, EntityManager, Transactional } from '@mikro-orm/core';
import {
  CreateGeneralDto,
  CreateManagerDto,
  UpdateGeneralDto,
  UpdateManagerDto,
} from './dto/user.dto';
import {
  EntityAlreadyExistsException,
  EntityNotFoundException,
} from '@/common/error/common.errors';
import { Staff } from '@/entities/staff.entity';
import * as bcrypt from 'bcrypt';
import { PermissionAction, PermissionResource } from '@/types/permission';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '@/configuration/config';
import { AssetService } from '../asset/asset.service';
import { AssetFor, AssetType, User } from '@/entities';
import { FILTERS } from '@/common/constants/constants';

@Injectable()
export class UserService {
  constructor(
    private em: EntityManager,
    private readonly assetService: AssetService,
    private configService: ConfigService<AppConfig, true>,
  ) {}

  getManagers() {
    return this.em.find(
      Staff,
      {},
      {
        populate: ['user'], //linebreak
        // filters: { [FILTERS.softDeleted]: false },
      },
    );
  }

  @Transactional()
  async createManager(createdByuserId: string, data: CreateManagerDto) {
    const file = data.photo;
    const asset = file
      ? await this.assetService.create({
          assetFor: AssetFor.USER,
          assetType: AssetType.IMAGE,
          file,
        })
      : null;

    const managerExists = await this.em.findOne(
      Staff,
      {
        user: { email: data.email },
      },
      {
        populate: ['user'],
        filters: { [FILTERS.softDeleted]: false },
      },
    );
    if (managerExists && !managerExists.deletedAt) {
      throw new EntityAlreadyExistsException('Manager already exists');
    }

    if (managerExists && managerExists.deletedAt) {
      assign(managerExists, {
        deletedAt: null,
        deletedById: null,
        createdBy: createdByuserId,
        permissions: {
          action: [PermissionAction.VIEW, PermissionAction.EDIT],
          recource: PermissionResource.MANAGER,
        },
      });
      assign(managerExists.user, {
        fullName: data.fullName,
        email: data.email,
        authMode: data.authMode,
        password: this.hashPassword(data.password),
        image: asset,
      });
      await this.em.flush();
      return managerExists;
    }

    const manager = this.em.create(Staff, {
      user: {
        fullName: data.fullName,
        email: data.email,
        authMode: data.authMode,
        password: this.hashPassword(data.password),
        image: asset,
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

  @Transactional()
  async updateManager(
    userId: string,
    managerId: string,
    data: UpdateManagerDto,
  ) {
    const manager = await this.em.findOne(
      Staff,
      { id: managerId, permissions: { recource: PermissionResource.GENERAL } },
      { populate: ['user'] },
    );
    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }

    let asset = manager.user.image;

    if (data.photo) {
      if (asset) await this.assetService.delete(userId, asset.id);
      asset = await this.assetService.create({
        assetFor: AssetFor.USER,
        assetType: AssetType.IMAGE,
        file: data.photo,
      });
    }

    assign(
      manager,
      {
        user: {
          fullName: data.fullName,
          image: asset,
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
          password: this.hashPassword(data.password),
        },
      },
      { ignoreUndefined: true },
    );
    await this.em.flush();

    return manager;
  }

  async deleteManager(userId: string, managerId: string) {
    const manager = await this.em.findOne(Staff, {
      id: managerId,
      permissions: { recource: PermissionResource.MANAGER },
    });
    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }
    manager.deletedAt = new Date();
    manager.deletedBy = this.em.getReference(User, userId);

    await this.em.flush();

    return;
  }

  private hashPassword(password: string): string {
    return bcrypt.hashSync(
      password,
      this.configService.get('bcryptSalt', { infer: true }),
    );
  }
}
