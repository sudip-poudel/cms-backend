import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { LoginFor, LoginUserRequestDto } from './auth.dto';
import { User } from '@/entities';
import bcrypt from 'bcrypt';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { AppConfig } from '@/configuration/config';
import { ConfigService } from '@nestjs/config';
import {
  AdminPayload,
  GeneralPayload,
  ManagerPayload,
  signPayload,
} from '@/common/utils/jwt';
import { UserRole } from '@/types/common';

@Injectable()
export class AuthService {
  constructor(
    private readonly em: EntityManager,
    private readonly configService: ConfigService<AppConfig, true>,
  ) {}

  async login(data: LoginUserRequestDto) {
    const user = await this.em.findOne(
      User,
      {
        email: data.email,
      },
      {
        populate: ['manager', 'general'],
      },
    );

    //FIXME: Add OTP login support
    if (!user || !user.password) {
      throw new EntityNotFoundException('User');
    }

    const secret = this.configService.get('jwtSecret', { infer: true });

    if (data.loginFor === LoginFor.MANAGER && user.manager) {
      if (!bcrypt.compareSync(data.password, user.password)) {
        throw new EntityNotFoundException('Manager');
      }
      const token = signPayload<ManagerPayload>(
        {
          type: UserRole.MANAGER,
          userId: user.id,
          managerId: user.manager.id,
        },
        secret,
        '15d',
      );
      return {
        token,
        user,
      };
    } else if (data.loginFor === LoginFor.GENERAL && user.general) {
      if (!bcrypt.compareSync(data.password, user.password)) {
        //FIXME: better error
        throw new EntityNotFoundException('General');
      }
      const token = signPayload<GeneralPayload>(
        {
          type: UserRole.GENERAL,
          userId: user.id,
          generalId: user.general.id,
        },
        secret,
        '15d',
      );

      return {
        token,
        user,
      };
    } else if (data.loginFor === LoginFor.ADMIN) {
      if (!user.isAdmin) {
        throw new EntityNotFoundException('Admin');
      }

      const isPasswordValid = bcrypt.compareSync(data.password, user.password);
      if (!isPasswordValid) {
        throw new EntityNotFoundException('Admin');
      }
      const token = signPayload<AdminPayload>(
        {
          type: UserRole.ADMIN,
          userId: user.id,
        },
        secret,
        '15d',
      );
      return {
        token,
      };
    }

    throw new EntityNotFoundException(data.loginFor);
  }

  private hashPassword(password: string): string {
    return bcrypt.hashSync(
      password,
      this.configService.get('bcryptSalt', { infer: true }),
    );
  }
}
