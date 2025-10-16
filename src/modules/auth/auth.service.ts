import { EntityManager } from '@mikro-orm/postgresql';
import { Inject, Injectable } from '@nestjs/common';
import { LoginUserRequestDto, VerrifyOtpDto } from './auth.dto';
import { User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { AppConfig } from '@/configuration/config';
import { ConfigService } from '@nestjs/config';
import { signPayload, UserPayload } from '@/common/utils/jwt';
import { REDIS_KEY } from '@/common/constants/constants';
import Redis from 'ioredis';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class AuthService {
  constructor(
    private readonly em: EntityManager,
    private readonly configService: ConfigService<AppConfig, true>,
    private readonly mailerService: MailerService,
    @Inject(REDIS_KEY) private readonly redis: Redis,
  ) {}

  async login(data: LoginUserRequestDto) {
    const user = await this.em.findOne(User, {
      email: data.email,
    });

    if (!user || !user.password) {
      throw new EntityNotFoundException('User');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await this.redis.setex(`OTP_${data.email}`, 300, otp); // OTP valid for 5 minutes

    void this.mailerService.sendMail({
      to: data.email,
      subject: 'OTP Code for CMS',
      text: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
    });

    return true;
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
    return user;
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
      '15d',
    );

    await this.redis.del(`OTP_${data.email}`);

    return {
      token,
      user,
    };
  }
}
