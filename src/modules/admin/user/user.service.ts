import { Injectable } from '@nestjs/common';
import {
  assign,
  EntityManager,
  ref,
  Transactional,
  wrap,
} from '@mikro-orm/core';
import {
  CreateCustomerUserRequestDto,
  CreateCleanerDto,
  CreateManagerDto,
  ListGeneralsQueryDto,
  ListManagerQueryDto,
  UpdateCleanerDto,
  UpdateManagerDto,
  UpdateCustomerUserDto,
} from './dto/user.dto';
import {
  EntityAlreadyExistsException,
  EntityNotFoundException,
  GeneralException,
} from '@/common/error/common.errors';
import { AssetService } from '../../asset/asset.service';
import { AssetFor, AssetType, Customer, CustomerUser, User } from '@/entities';
import { FILTERS } from '@/common/constants/constants';
import { UserRole } from '@/entities/types/user';
import { EntityPatcherService } from '@/common/entityPatcher.service';
import { dateFilter } from '@/common/utils/dateFilter';
import { Manager } from '@/entities/manager.entity';

@Injectable()
export class AdminUserService {
  constructor(
    private em: EntityManager,
    private readonly assetService: AssetService,
    private entityPatcher: EntityPatcherService,
  ) {}

  getManagers(filters: ListManagerQueryDto) {
    return this.em.findAndCount(
      User,
      {
        role: UserRole.MANAGER,
        createdAt: dateFilter(filters.dateFrom, filters.dateTo),
        fullName: filters.search
          ? { $ilike: `%${filters.search}%` }
          : undefined,
      },
      {
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
        populate: ['customerUser.customer', 'image', 'createdBy'],
      },
    );
  }

  getCleaners(filters: ListGeneralsQueryDto) {
    return this.em.findAndCount(
      User,
      {
        role: UserRole.CLEANER,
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
      User,
      { id: managerId },
      { populate: ['image', 'createdBy'] },
    );

    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }

    return manager;
  }
  async getCleaner(cleanerId: string) {
    const general = await this.em.findOne(
      User,
      { id: cleanerId, role: UserRole.CLEANER },
      { populate: ['image', 'cleaner', 'createdBy'] },
    );
    if (!general) {
      throw new EntityNotFoundException('Cleaner');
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

    const user = await this.em.findOne(
      User,
      {
        email: data.email,
      },
      {
        populate: ['manager'],
        filters: { [FILTERS.softDeleted]: false },
      },
    );
    if (user && !user.deletedAt) {
      throw new EntityAlreadyExistsException('Manager');
    }

    if (user && user.deletedAt) {
      const isManager = user.role === UserRole.MANAGER;

      if (!isManager) {
        throw new GeneralException('User already exists as' + user.role, 400);
      }

      if (!user.manager) {
        throw new GeneralException('User does not have manager profile', 400);
      }

      assign(user, {
        id: user.id,
        deletedAt: null,
        deletedById: null,
        createdBy: createdByuserId,
      });

      await this.em.flush();

      return user;
    }

    const newManager = new Manager();

    const newUser = this.em.create(User, {
      role: UserRole.MANAGER,
      fullName: data.fullName,
      email: data.email,
      image: asset,
      createdBy: ref(User, createdByuserId),
      manager: newManager,
    });

    await this.em.persistAndFlush(newUser);

    return newUser;
  }

  @Transactional()
  async updateManager(
    currUserId: string,
    managerId: string,
    data: UpdateManagerDto,
  ) {
    const manager = await this.em.findOne(
      User,
      { id: managerId },
      { populate: ['image', 'manager'] },
    );
    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }

    let asset = manager.image?.unwrap();

    //TODO: fix image deletion using null data
    if (data.photo) {
      if (asset) {
        await this.assetService.delete(currUserId, asset.id);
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
        image: asset,
      },
      { ignoreUndefined: true },
    );

    if (data.ended !== undefined) {
      if (data.ended) {
        manager.endedAt = new Date();
        manager.endedBy = ref(User, currUserId);
      } else {
        manager.endedAt = null;
        manager.endedBy = null;
      }
    }

    await this.em.persistAndFlush(manager);

    return manager;
  }

  async createCleaner(_createdByuserId: string, data: CreateCleanerDto) {
    const file = data.photo;

    const asset = file
      ? await this.assetService.create({
          assetFor: AssetFor.USER,
          assetType: AssetType.IMAGE,
          file,
        })
      : null;

    const user = await this.em.findOne(
      User,
      {
        email: data.email,
      },
      {
        populate: ['image', 'cleaner'],
        filters: { [FILTERS.softDeleted]: false },
      },
    );
    if (user && !user.deletedAt) {
      throw new EntityAlreadyExistsException('User');
    }

    if (user && user.deletedAt) {
      const isCleaner = user.role === UserRole.MANAGER;

      if (!isCleaner) {
        throw new GeneralException('User already exists as' + user.role, 400);
      }

      if (!user.cleaner) {
        throw new GeneralException('User does not have cleaner profile', 400);
      }
      assign(user, {
        deletedAt: null,
        deletedById: null,
        image: asset,
      });
      await this.em.flush();
      return user;
    }

    const cleaner = this.em.create(User, {
      role: UserRole.CLEANER,
      fullName: data.fullName,
      email: data.email,
      image: asset,
    });

    await this.em.flush();

    return cleaner;
  }

  async updateCleaner(
    cleanerId: string,
    userId: string,
    data: UpdateCleanerDto,
  ) {
    const cleaner = await this.em.findOne(
      User,
      { id: cleanerId, role: UserRole.CLEANER },
      { populate: ['image', 'cleaner'] },
    );
    if (!cleaner) {
      throw new EntityNotFoundException('Cleaner');
    }

    if (data.email) {
      const emailExists = await this.em.findOne(
        User,
        {
          email: data.email,
          id: { $ne: cleanerId },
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

    this.entityPatcher.patch(cleaner, patch);

    let asset = cleaner.image?.unwrap();

    if (photo) {
      if (asset) await this.assetService.delete(cleanerId, asset.id);
      asset = await this.assetService.create({
        assetFor: AssetFor.USER,
        assetType: AssetType.IMAGE,
        file: photo,
        userId: cleaner.id,
      });
    }

    if (ended !== undefined) {
      if (ended) {
        cleaner.endedAt = new Date();
        cleaner.endedBy = ref(User, userId);
      } else {
        cleaner.endedAt = null;
        cleaner.endedBy = null;
      }
    }

    await this.em.persistAndFlush(cleaner);

    return cleaner;
  }

  async createCustomerUser(
    _createdByuserId: string,
    data: CreateCustomerUserRequestDto,
  ) {
    const file = data.photo;

    const asset = file
      ? await this.assetService.create({
          assetFor: AssetFor.USER,
          assetType: AssetType.IMAGE,
          file,
        })
      : null;

    const customer = await this.em.findOne(Customer, { id: data.customerId });

    if (!customer) {
      throw new EntityNotFoundException('Customer');
    }

    const user = await this.em.findOne(
      User,
      {
        email: data.email,
      },
      {
        populate: ['image', 'customerUser.customer'],
        filters: { [FILTERS.softDeleted]: false },
      },
    );
    if (user && !user.deletedAt) {
      throw new EntityAlreadyExistsException('User');
    }

    if (user && user.deletedAt) {
      const isCustomerUser = user.role === UserRole.CUSTOMER_MANAGER;

      if (!isCustomerUser) {
        throw new GeneralException('User already exists as' + user.role, 400);
      }

      if (!user.customerUser) {
        throw new GeneralException('User does not have customer profile', 500);
      }
      assign(user, {
        deletedAt: null,
        deletedById: null,
        customerUser: {
          customer: data.customerId,
        },
        image: asset,
      });
      await this.em.flush();
      return user;
    }

    const customerUser = new CustomerUser();
    customerUser.customer = ref(Customer, data.customerId);

    const cleaner = this.em.create(User, {
      role: UserRole.CUSTOMER_MANAGER,
      fullName: data.fullName,
      customerUser: customerUser,
      email: data.email,
      image: asset,
    });

    await this.em.flush();

    return cleaner;
  }

  async updateCustomerUser(
    customerUserId: string,
    userId: string,
    data: UpdateCustomerUserDto,
  ) {
    const customerUser = await this.em.findOne(
      User,
      { id: customerUserId, role: UserRole.CUSTOMER_MANAGER },
      { populate: ['image', 'customerUser'] },
    );
    if (!customerUser || !customerUser.customerUser) {
      throw new EntityNotFoundException('User');
    }

    // TODO: can remove the check as e have db unique email now
    if (data.email) {
      const emailExists = await this.em.findOne(
        User,
        {
          email: data.email,
          id: { $ne: customerUserId },
        },
        {
          filters: { [FILTERS.softDeleted]: false },
        },
      );
      if (emailExists) {
        throw new EntityAlreadyExistsException('User with this email');
      }
    }

    const { photo, ended, customerId, ...patch } = data;

    if (customerId) {
      const customer = await this.em.findOne(Customer, { id: customerId });
      if (!customer) {
        throw new EntityNotFoundException('Customer');
      }
      customerUser.customerUser.unwrap().customer = ref(Customer, customerId);
    }

    this.entityPatcher.patch(customerUser, patch);

    let asset = customerUser.image?.unwrap();

    if (photo) {
      if (asset) await this.assetService.delete(customerUserId, asset.id);
      asset = await this.assetService.create({
        assetFor: AssetFor.USER,
        assetType: AssetType.IMAGE,
        file: photo,
        userId: customerUser.id,
      });
    }

    if (ended !== undefined) {
      if (ended) {
        customerUser.endedAt = new Date();
        customerUser.endedBy = ref(User, userId);
      } else {
        customerUser.endedAt = null;
        customerUser.endedBy = null;
      }
    }

    await this.em.persistAndFlush(customerUser);

    return customerUser;
  }

  async deleteUser(currUserId: string, userId: string) {
    if (currUserId === userId) {
      throw new GeneralException('You cannot delete yourself');
    }

    const user = await this.em.findOne(User, {
      id: userId,
    });

    if (!user) {
      throw new EntityNotFoundException('User');
    }

    user.deletedAt = new Date();
    user.deletedBy = ref(User, currUserId);

    return await this.em.persistAndFlush(user);
  }
}
