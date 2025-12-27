import { EntityManager } from '@mikro-orm/postgresql';
import { Inject, Injectable } from '@nestjs/common';
import { LoginUserRequestDto, VerrifyOtpDto } from './auth.dto';
import { User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { AppConfig } from '@/configuration/config';
import { ConfigService } from '@nestjs/config';
import { CustomerPayload, signPayload, UserPayload } from '@/common/utils/jwt';
import { REDIS_KEY } from '@/common/constants/constants';
import Redis from 'ioredis';
import { MailerService } from '@nestjs-modules/mailer';
import { UserRole } from '@/entities/types/user';
import { CustomerUser } from '@/entities/customerUser.entity';
import { getOnsignalId } from '@/common/utils/getOnsignalId';

@Injectable()
export class AuthService {
  constructor(
    private readonly em: EntityManager,
    private readonly configService: ConfigService<AppConfig, true>,
    private readonly mailerService: MailerService,
    @Inject(REDIS_KEY) private readonly redis: Redis,
  ) {}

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

  async staffLogin(data: LoginUserRequestDto) {
    const staff = await this.em.findOne(User, {
      email: data.email,
      role: UserRole.STAFF,
    });
    if (!staff) {
      throw new EntityNotFoundException('User');
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await this.redis.setex(`OTP_${data.email}`, 300, otp);

    void this.mailerService.sendMail({
      to: data.email,
      subject: 'OTP Code for CMS',
      text: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
    });

    return staff;
  }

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

  async getMe(userId: string) {
    const user = await this.em.findOne(
      User,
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

  async verifyOtp(data: VerrifyOtpDto) {
    const user = await this.em.findOne(
      User,
      { email: data.email },
      {
        populate: ['image'],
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

    const token = signPayload<UserPayload>(
      {
        type: user.role,
        userId: user.id,
      },
      secret,
      {
        expiresIn: '15d',
      },
    );

    await this.redis.del(`OTP_${data.email}`);

    const oneSignalId = getOnsignalId(user.id, secret);

    return {
      token,
      user,
      oneSignalId,
    };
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
}
