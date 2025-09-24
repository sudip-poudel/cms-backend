import { Injectable } from '@nestjs/common';
import { assign, EntityManager, Transactional, wrap } from '@mikro-orm/core';
import {
  CreateGeneralDto,
  CreateManagerDto,
  ListGeneralsQueryDto,
  ListManagerQueryDto,
  UpdateGeneralDto,
  UpdateManagerDto,
} from './dto/user.dto';
import {
  EntityAlreadyExistsException,
  EntityNotFoundException,
  GeneralException,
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

  getManagers(filters: ListManagerQueryDto) {
    return this.em.findAndCount(
      Staff,
      {
        user: {
          fullName: filters.search
            ? { $ilike: `%${filters.search}%` }
            : undefined,
        },
        permissions: { recource: PermissionResource.MANAGER },
      },
      {
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
        populate: ['user', 'user.image', 'createdBy.fullName'], //linebreak
      },
    );
  }

  getGenerals(filters: ListGeneralsQueryDto) {
    return this.em.findAndCount(
      Staff,
      {
        user: {
          fullName: filters.search
            ? { $ilike: `%${filters.search}%` }
            : undefined,
        },
        permissions: { recource: PermissionResource.GENERAL },
      },
      {
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
        populate: ['user', 'user.image', 'createdBy.fullName'], //linebreak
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
      throw new EntityAlreadyExistsException('Manager');
    }

    if (managerExists && managerExists.deletedAt) {
      assign(managerExists, {
        id: managerExists.id,
        deletedAt: null,
        deletedById: null,
        createdBy: createdByuserId,
        permissions: {
          action: [PermissionAction.VIEW, PermissionAction.EDIT],
          recource: PermissionResource.MANAGER,
        },
      });
      assign(managerExists.user, {
        id: managerExists.user.id,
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
      { id: managerId, permissions: { recource: PermissionResource.MANAGER } },
      { populate: ['user', 'user.image'] },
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

    wrap(manager).assign(
      {
        id: managerId,
        user: {
          id: manager.user.id,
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
    const file = data.photo;

    const asset = file
      ? await this.assetService.create({
          assetFor: AssetFor.USER,
          assetType: AssetType.IMAGE,
          file,
        })
      : null;

    const generalExists = await this.em.findOne(
      Staff,
      {
        user: { email: data.email },
      },
      {
        populate: ['user'],
        filters: { [FILTERS.softDeleted]: false },
      },
    );
    if (generalExists && !generalExists.deletedAt) {
      throw new EntityAlreadyExistsException('General');
    }

    if (generalExists && generalExists.deletedAt) {
      assign(generalExists, {
        id: generalExists.id,
        deletedAt: null,
        deletedById: null,
        createdBy: createdByuserId,
        permissions: {
          action: [PermissionAction.VIEW, PermissionAction.EDIT],
          recource: PermissionResource.GENERAL,
        },
      });
      assign(generalExists.user, {
        id: generalExists.user.id,
        fullName: data.fullName,
        email: data.email,
        authMode: data.authMode,
        password: this.hashPassword(data.password),
        image: asset,
      });
      await this.em.flush();
      return generalExists;
    }

    const general = this.em.create(Staff, {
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
    return general;
  }

  async updateGeneral(generalId: string, data: UpdateGeneralDto) {
    const general = await this.em.findOne(
      Staff,
      { id: generalId, permissions: { recource: PermissionResource.GENERAL } },
      { populate: ['user'] },
    );
    if (!general) {
      throw new EntityNotFoundException('General');
    }

    let asset = general.user.image;

    if (data.photo) {
      if (asset) await this.assetService.delete(generalId, asset.id);
      asset = await this.assetService.create({
        assetFor: AssetFor.USER,
        assetType: AssetType.IMAGE,
        file: data.photo,
        userId: general.user.id,
      });
    }

    assign(
      general,
      {
        id: generalId,
        user: {
          id: general.user.id,
          fullName: data.fullName,
          password: this.hashPassword(data.password),
        },
      },
      { ignoreUndefined: true },
    );
    await this.em.flush();

    return general;
  }

  async deleteUser(currUserId: string, userId: string) {
    if (currUserId === userId) {
      throw new GeneralException('You cannot delete yourself');
    }

    const user = await this.em.findOne(User, {
      id: userId,
    });

    const staffs = await this.em.find(Staff, {
      user: {
        id: userId,
      },
    });

    if (!user) {
      throw new EntityNotFoundException('User');
    }

    if (staffs.length) {
      for (const staff of staffs) {
        if (staff.deletedAt) continue;
        staff.deletedAt = new Date();
        staff.deletedBy = this.em.getReference(User, currUserId);
      }
    }

    user.deletedAt = new Date();
    user.deletedBy = this.em.getReference(User, currUserId);

    return await this.em.flush();
  }

  private hashPassword(password: string): string {
    return bcrypt.hashSync(
      password,
      this.configService.get('bcryptSalt', { infer: true }),
    );
  }
}
