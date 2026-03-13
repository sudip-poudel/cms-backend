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
  ListManagerQueryDto,
  UpdateCleanerDto,
  UpdateManagerDto,
  UpdateCustomerUserDto,
  ListCleanersQueryDto,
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
import { Cleaner } from '@/entities/cleaner.entity';
import { EventService } from '@/modules/event/event.service';
import { ManagerCreatedEvent } from '@/modules/event/payloads/managerCreated.event';
import { ManagerUpdatedEvent } from '@/modules/event/payloads/managerUpdated.event';
import { CleanerCreatedEvent } from '@/modules/event/payloads/cleanerCreated.event';
import { CleanerUpdatedEvent } from '@/modules/event/payloads/cleanerUpdated.event';
import { CustomerUserCreatedEvent } from '@/modules/event/payloads/customerUserCreated.event';
import { CustomerUserUpdatedEvent } from '@/modules/event/payloads/customerUserUpdated.event';
import { UserDeletedEvent } from '@/modules/event/payloads/userDeleted.event';

@Injectable()
export class AdminUserService {
  constructor(
    private em: EntityManager,
    private readonly assetService: AssetService,
    private entityPatcher: EntityPatcherService,
    private eventService: EventService,
  ) {}

  getManagers(filters: ListManagerQueryDto) {
    return this.em.findAndCount(
      Manager,
      {
        createdAt: dateFilter(filters.dateFrom, filters.dateTo),
        user: {
          fullName: filters.search
            ? { $ilike: `%${filters.search}%` }
            : undefined,
        },
      },
      {
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
        populate: ['user', 'user.image', 'user.createdBy'],
      },
    );
  }

  getCleaners(filters: ListCleanersQueryDto) {
    return this.em.findAndCount(
      Cleaner,
      {
        createdAt: dateFilter(filters.dateFrom, filters.dateTo),
        user: {
          fullName: filters.search
            ? { $ilike: `%${filters.search}%` }
            : undefined,
        },
      },
      {
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
        populate: ['user.image', 'user.cleaner', 'user.createdBy'],
      },
    );
  }

  getCustomerUsers(filters: ListManagerQueryDto) {
    return this.em.findAndCount(
      CustomerUser,
      {
        createdAt: dateFilter(filters.dateFrom, filters.dateTo),
        user: {
          fullName: filters.search
            ? { $ilike: `%${filters.search}%` }
            : undefined,
        },
      },
      {
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
        populate: ['user', 'user.image', 'user.createdBy', 'customer'],
      },
    );
  }

  async getManager(managerId: string) {
    const manager = await this.em.findOne(
      Manager,
      { id: managerId },
      { populate: ['user.image', 'user.createdBy'] },
    );

    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }

    return manager;
  }

  async getCustomerUser(customerUserId: string) {
    const manager = await this.em.findOne(
      CustomerUser,
      { id: customerUserId },
      { populate: ['user.image', 'user.createdBy'] },
    );

    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }

    return manager;
  }

  async getCleaner(cleanerId: string) {
    const cleaner = await this.em.findOne(
      Cleaner,
      { id: cleanerId },
      { populate: ['user.image', 'user.createdBy'] },
    );
    if (!cleaner) {
      throw new EntityNotFoundException('Cleaner');
    }

    return cleaner;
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

      await this.eventService.emit(
        'managerCreated',
        new ManagerCreatedEvent({
          userId: createdByuserId,
          managerId: user.manager.id,
        }),
      );

      return user;
    }

    const newUser = this.em.create(User, {
      role: UserRole.MANAGER,
      fullName: data.fullName,
      email: data.email,
      image: asset,
      createdBy: ref(User, createdByuserId),
    });

    const newManager = this.em.create(Manager, {
      user: newUser,
    });

    await this.em.persistAndFlush(newUser);

    await this.eventService.emit(
      'managerCreated',
      new ManagerCreatedEvent({
        userId: createdByuserId,
        managerId: newManager.id,
      }),
    );

    return newUser;
  }

  @Transactional()
  async updateManager(
    currUserId: string,
    managerId: string,
    data: UpdateManagerDto,
  ) {
    const manager = await this.em.findOne(
      Manager,
      { id: managerId },
      { populate: ['user.image', 'user'] },
    );
    if (!manager) {
      throw new EntityNotFoundException('Manager');
    }

    const diff = this.entityPatcher.patchAndGenerateDiff(
      manager.user.unwrap(),
      { fullName: data.fullName },
    );

    let asset = manager.user.unwrap().image?.unwrap();

    //TODO: fix image deletion using null data
    if (data.photo) {
      if (asset) {
        await this.assetService.delete(currUserId, asset.id);
        manager.user.unwrap().image = null;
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
        user: {
          id: manager.user.id,
          image: asset,
        },
      },
      { ignoreUndefined: true },
    );

    if (data.ended !== undefined) {
      if (data.ended) {
        manager.user.unwrap().endedAt = new Date();
        manager.user.unwrap().endedBy = ref(User, currUserId);
      } else {
        manager.user.unwrap().endedAt = null;
        manager.user.unwrap().endedBy = null;
      }
    }

    await this.em.persistAndFlush(manager);

    if (diff.length > 0) {
      await this.eventService.emit(
        'managerUpdated',
        new ManagerUpdatedEvent({
          userId: currUserId,
          managerId,
          diff,
        }),
      );
    }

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

      await this.eventService.emit(
        'cleanerCreated',
        new CleanerCreatedEvent({
          userId: _createdByuserId,
          cleanerId: user.cleaner.id,
        }),
      );

      return user;
    }

    const cleaner = this.em.create(User, {
      role: UserRole.CLEANER,
      fullName: data.fullName,
      email: data.email,
      image: asset,
    });

    const cleanerProfile = this.em.create(Cleaner, {
      user: cleaner,
    });

    await this.em.flush();

    await this.eventService.emit(
      'cleanerCreated',
      new CleanerCreatedEvent({
        userId: _createdByuserId,
        cleanerId: cleanerProfile.id,
      }),
    );

    return cleaner;
  }

  async updateCleaner(
    cleanerId: string,
    userId: string,
    data: UpdateCleanerDto,
  ) {
    const cleaner = await this.em.findOne(
      Cleaner,
      { id: cleanerId },
      { populate: ['user.image', 'user'] },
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

    const diff = this.entityPatcher.patchAndGenerateDiff(
      cleaner.user.unwrap(),
      patch,
    );

    let asset = cleaner.user.unwrap().image?.unwrap();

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
        cleaner.user.unwrap().endedAt = new Date();
        cleaner.user.unwrap().endedBy = ref(User, userId);
      } else {
        cleaner.user.unwrap().endedAt = null;
        cleaner.user.unwrap().endedBy = null;
      }
    }

    await this.em.persistAndFlush(cleaner);

    if (diff.length > 0) {
      await this.eventService.emit(
        'cleanerUpdated',
        new CleanerUpdatedEvent({
          userId,
          cleanerId,
          diff,
        }),
      );
    }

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

      await this.eventService.emit(
        'customerUserCreated',
        new CustomerUserCreatedEvent({
          userId: _createdByuserId,
          customerUserId: user.customerUser.id,
        }),
      );

      return user;
    }

    const customerUser = this.em.create(User, {
      role: UserRole.CUSTOMER_MANAGER,
      fullName: data.fullName,
      email: data.email,
      image: asset,
    });

    const customerUserProfile = this.em.create(CustomerUser, {
      user: customerUser,
      customer: customer,
    });

    await this.em.flush();

    await this.eventService.emit(
      'customerUserCreated',
      new CustomerUserCreatedEvent({
        userId: _createdByuserId,
        customerUserId: customerUserProfile.id,
      }),
    );

    return customerUser;
  }

  async updateCustomerUser(
    customerUserId: string,
    userId: string,
    data: UpdateCustomerUserDto,
  ) {
    const customerUser = await this.em.findOne(
      CustomerUser,
      { id: customerUserId },
      { populate: ['user.image'] },
    );
    if (!customerUser) {
      throw new EntityNotFoundException('Customer User');
    }

    // TODO: can remove the check as we have db unique email now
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
      customerUser.customer = ref(Customer, customerId);
    }

    const diff = this.entityPatcher.patchAndGenerateDiff(
      customerUser.user.unwrap(),
      patch,
    );

    let asset = customerUser.user.unwrap().image?.unwrap();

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
        customerUser.user.unwrap().endedAt = new Date();
        customerUser.user.unwrap().endedBy = ref(User, userId);
      } else {
        customerUser.user.unwrap().endedAt = null;
        customerUser.user.unwrap().endedBy = null;
      }
    }

    await this.em.persistAndFlush(customerUser);

    if (diff.length > 0) {
      await this.eventService.emit(
        'customerUserUpdated',
        new CustomerUserUpdatedEvent({
          userId,
          customerUserId,
          diff,
        }),
      );
    }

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

    await this.em.persistAndFlush(user);

    await this.eventService.emit(
      'userDeleted',
      new UserDeletedEvent({
        userId: currUserId,
        deletedUserName: user.fullName,
        deletedUserRole: user.role,
      }),
    );
  }
}
