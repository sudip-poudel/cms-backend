import { Injectable } from '@nestjs/common';
import {
  assign,
  EntityManager,
  ref,
  Transactional,
  wrap,
} from '@mikro-orm/core';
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
import { AssetService } from '../../asset/asset.service';
import { AssetFor, AssetType, User } from '@/entities';
import { FILTERS } from '@/common/constants/constants';
import { CustomerUser } from '@/entities/customerUser.entity';
import { UserRole } from '@/entities/types/user';
import { Customer } from '@/entities/customer.entity';
import { EntityPatcherService } from '@/common/entityPatcher.service';
import { dateFilter } from '@/common/utils/dateFilter';

@Injectable()
export class AdminUserService {
  constructor(
    private em: EntityManager,
    private readonly assetService: AssetService,
    private entityPatcher: EntityPatcherService,
  ) {}

  getManagers(filters: ListManagerQueryDto) {
    return this.em.findAndCount(
      CustomerUser,
      {
        customer: filters.customerId,
        createdAt: dateFilter(filters.dateFrom, filters.dateTo),
        fullName: filters.search
          ? { $ilike: `%${filters.search}%` }
          : undefined,
      },
      {
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
        populate: ['customer', 'image', 'createdBy'],
      },
    );
  }

  getGenerals(filters: ListGeneralsQueryDto) {
    return this.em.findAndCount(
      User,
      {
        role: UserRole.STAFF,
        createdAt: dateFilter(filters.dateFrom, filters.dateTo),
        fullName: filters.search
          ? { $ilike: `%${filters.search}%` }
          : undefined,
      },
      {
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
        populate: ['image'],
      },
    );
  }

  async getManager(managerId: string) {
    const manager = await this.em.findOne(
      CustomerUser,
      { id: managerId },
      { populate: ['image', 'createdBy'] },
    );

    if (!manager) {
      throw new EntityNotFoundException('General');
    }

    return manager;
  }
  async getGeneral(generalId: string) {
    const general = await this.em.findOne(
      User,
      { id: generalId, role: UserRole.STAFF },
      { populate: ['image'] },
    );
    if (!general) {
      throw new EntityNotFoundException('General');
    }

    return general;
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
      CustomerUser,
      {
        email: data.email,
        customer: data.customerId,
      },
      {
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
      });
      await this.em.flush();
      return managerExists;
    }

    const manager = this.em.create(CustomerUser, {
      fullName: data.fullName,
      email: data.email,
      customer: this.em.getReference(Customer, data.customerId),
      image: asset,
      createdBy: createdByuserId,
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
      CustomerUser,
      { id: managerId },
      { populate: ['image'] },
    );
    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }

    let asset = manager.image?.unwrap();

    //TODO: fix image deletion using null data
    if (data.photo) {
      if (asset) {
        await this.assetService.delete(userId, asset.id);
        manager.image = null;
      }
      if (data.photo !== null) {
        asset = await this.assetService.create({
          assetFor: AssetFor.USER,
          assetType: AssetType.IMAGE,
          file: data.photo,
        });
      }
    }

    wrap(manager).assign(
      {
        id: managerId,
        fullName: data.fullName,
        image: asset,
      },
      { ignoreUndefined: true },
    );

    if (data.ended !== undefined) {
      if (data.ended) {
        manager.endedAt = new Date();
        manager.endedBy = ref(User, userId);
      } else {
        manager.endedAt = null;
        manager.endedBy = null;
      }
    }

    await this.em.persistAndFlush(manager);

    return manager;
  }

  async createGeneral(_createdByuserId: string, data: CreateGeneralDto) {
    const file = data.photo;

    const asset = file
      ? await this.assetService.create({
          assetFor: AssetFor.USER,
          assetType: AssetType.IMAGE,
          file,
        })
      : null;

    const generalExists = await this.em.findOne(
      User,
      {
        email: data.email,
      },
      {
        populate: ['image'],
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
        image: asset,
      });
      await this.em.flush();
      return generalExists;
    }

    const general = this.em.create(User, {
      role: UserRole.STAFF,
      fullName: data.fullName,
      email: data.email,
      image: asset,
    });

    await this.em.flush();
    return general;
  }

  async updateGeneral(
    generalId: string,
    userId: string,
    data: UpdateGeneralDto,
  ) {
    const general = await this.em.findOne(
      User,
      { id: generalId, role: UserRole.STAFF },
      { populate: ['image'] },
    );
    if (!general) {
      throw new EntityNotFoundException('General');
    }

    if (data.email) {
      const emailExists = await this.em.findOne(
        User,
        {
          email: data.email,
          id: { $ne: generalId },
        },
        {
          filters: { [FILTERS.softDeleted]: false },
        },
      );
      if (emailExists) {
        throw new EntityAlreadyExistsException('User with this email');
      }
    }

    const { photo, ended, ...patch } = data;

    this.entityPatcher.patch(general, patch);

    let asset = general.image?.unwrap();

    if (photo) {
      if (asset) await this.assetService.delete(generalId, asset.id);
      asset = await this.assetService.create({
        assetFor: AssetFor.USER,
        assetType: AssetType.IMAGE,
        file: photo,
        userId: general.id,
      });
    }

    if (ended !== undefined) {
      if (ended) {
        general.endedAt = new Date();
        general.endedBy = ref(User, userId);
      } else {
        general.endedAt = null;
        general.endedBy = null;
      }
    }

    await this.em.persistAndFlush(general);

    return general;
  }

  async deleteUser(currUserId: string, userId: string) {
    if (currUserId === userId) {
      throw new GeneralException('You cannot delete yourself');
    }

    const staff = await this.em.findOne(User, {
      id: userId,
      role: UserRole.STAFF,
    });

    if (!staff) {
      throw new EntityNotFoundException('User');
    }

    staff.deletedAt = new Date();
    staff.deletedBy = ref(User, currUserId);

    return await this.em.persistAndFlush(staff);
  }

  async deleteManager(managerId: string) {
    const manager = await this.em.findOne(CustomerUser, {
      id: managerId,
    });

    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }

    return await this.em.removeAndFlush(manager);
  }
}
