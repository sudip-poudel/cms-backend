import { EntityManager } from '@mikro-orm/postgresql';
import {
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { LoginUserRequestDto, VerrifyOtpDto } from './auth.dto';
import { User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { AppConfig } from '@/configuration/config';
import { ConfigService } from '@nestjs/config';
import { AuthPayload, signPayload, UserPayload } from '@/common/utils/jwt';
import { REDIS_KEY } from '@/common/constants/constants';
import Redis from 'ioredis';
import { MailerService } from '@nestjs-modules/mailer';
import { getOnsignalId } from '@/common/utils/getOnsignalId';
import { UserRole } from '@/entities/types';

@Injectable()
export class AuthService {
  constructor(
    private readonly em: EntityManager,
    private readonly configService: ConfigService<AppConfig, true>,
    private readonly mailerService: MailerService,
    @Inject(REDIS_KEY) private readonly redis: Redis,
  ) {}

  async login(data: LoginUserRequestDto) {
    const user = await this.em.findOne(User, { email: data.email });
    if (!user) {
      throw new EntityNotFoundException('User');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await this.redis.setex(`OTP_${data.email}`, 300, otp);

    void this.mailerService.sendMail({
      to: data.email,
      subject: 'OTP Code for CMS',
      text: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
    });

    return user;
  }

  async getMe(userId: string) {
    const user = await this.em.findOne(
      User,
      { id: userId },
      { populate: ['image', 'customerUser', 'cleaner', 'manager'] },
    );
    if (!user) {
      throw new EntityNotFoundException('User');
    }

    const secret = this.configService.get('jwtSecret', { infer: true });

    const oneSignalId = getOnsignalId(user.id, secret);

    return { user, oneSignalId };
  }

  async verifyOtp(data: VerrifyOtpDto) {
    const user = await this.em.findOne(
      User,
      { email: data.email },
      {
        populate: ['image', 'customerUser.customer', 'cleaner', 'manager'],
      },
    );
    if (!user) {
      throw new EntityNotFoundException('User');
    }

    const env = this.configService.get('nodeEnv', { infer: true });

    const otp =
      env !== 'production'
        ? '888888'
        : await this.redis.get(`OTP_${data.email}`);

    if (otp !== data.otp) {
      throw new EntityNotFoundException('OTP');
    }

    const secret = this.configService.get('jwtSecret', { infer: true });

    const payload: AuthPayload = this.generatePayload(user);

    const token = signPayload<AuthPayload>(payload, secret, {
      expiresIn: '15d',
    });

    await this.redis.del(`OTP_${data.email}`);

    const oneSignalId = getOnsignalId(user.id, secret);

    return {
      token,
      user,
      oneSignalId,
    };
  }

  private generatePayload(user: User): UserPayload {
    switch (user.role) {
      case UserRole.MANAGER:
        if (!user.manager) {
          Logger.error(
            `User with id ${user.id} has role MANAGER but no manager relation found`,
          );
          throw new InternalServerErrorException();
        }
        return {
          type: UserRole.MANAGER,
          userId: user.id,
          managerId: user.manager.id,
        };
      case UserRole.CLEANER:
        if (!user.cleaner) {
          Logger.error(
            `User with id ${user.id} has role CLEANER but no cleaner relation found`,
          );
          throw new InternalServerErrorException();
        }

        return {
          type: user.role,
          userId: user.id,
          cleanerId: user.cleaner.id,
        };
      case UserRole.CUSTOMER_MANAGER:
        if (!user.customerUser) {
          Logger.error(
            `User with id ${user.id} has role CUSTOMER_MANAGER but no customerUser relation found`,
          );
          throw new InternalServerErrorException();
        }

        return {
          type: user.role,
          userId: user.id,
          customerUserId: user.customerUser.id,
          customerId: user.customerUser.unwrap().customer.id,
        };
      case UserRole.ADMIN:
        return {
          type: user.role,
          userId: user.id,
        };
    }
  }

  /*

  async managerLogin(data: LoginUserRequestDto) {
    const manager = await this.em.findOne(CustomerUser, {
      email: data.email,
    });

    if (!manager) {
      throw new EntityNotFoundException('User');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await this.redis.setex(`OTP_${data.email}`, 300, otp);

    void this.mailerService.sendMail({
      to: data.email,
      subject: 'OTP Code for CMS',
      text: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
    });

    return manager;
  }

  async getMeCustomer(userId: string) {
    const user = await this.em.findOne(
      CustomerUser,
      { id: userId },
      { populate: ['image'] },
    );
    if (!user) {
      throw new EntityNotFoundException('User');
    }

    const secret = this.configService.get('jwtSecret', { infer: true });

    const oneSignalId = getOnsignalId(user.id, secret);

    return { user, oneSignalId };
  }

  async verifyManagerOtp(data: VerrifyOtpDto) {
    const manager = await this.em.findOne(
      CustomerUser,
      { email: data.email },
      {
        populate: ['image'],
      },
    );
    if (!manager) {
      throw new EntityNotFoundException('User');
    }

    const env = this.configService.get('nodeEnv', { infer: true });

    const otp =
      env !== 'production'
        ? '888888'
        : await this.redis.get(`OTP_${data.email}`);

    if (otp !== data.otp) {
      throw new EntityNotFoundException('OTP');
    }

    const secret = this.configService.get('jwtSecret', { infer: true });

    const token = signPayload<CustomerPayload>(
      {
        customerId: manager.customer.id,
        userId: manager.id,
      },
      secret,
      {
        expiresIn: '15d',
      },
    );

    await this.redis.del(`OTP_${data.email}`);

    const oneSignalId = getOnsignalId(manager.id, secret);

    return {
      token,
      user: manager,
      oneSignalId,
    };
  }

  async adminLogin(data: LoginUserRequestDto) {
    const user = await this.em.findOne(User, {
      email: data.email,
      role: UserRole.ADMIN,
    });
    if (!user) {
      throw new EntityNotFoundException('User');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await this.redis.setex(`OTP_${data.email}`, 300, otp);

    void this.mailerService.sendMail({
      to: data.email,
      subject: 'OTP Code for CMS',
      text: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
    });

    return user;
  }

  */
}
