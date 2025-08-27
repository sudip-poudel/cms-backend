import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { LoginUserRequestDto } from './auth.dto';
import { User } from '@/entities';
import * as bcrypt from 'bcrypt';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { AppConfig } from '@/configuration/config';
import { ConfigService } from '@nestjs/config';
import { signPayload, StaffPayload } from '@/common/utils/jwt';
import { UserRole } from '@/types/common';
import { Staff } from '@/entities/staff.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly em: EntityManager,
    private readonly configService: ConfigService<AppConfig, true>,
  ) {}

  async login(data: LoginUserRequestDto) {
    const user = await this.em.findOne(User, {
      email: data.email,
    });

    //FIXME: Add OTP login support
    if (!user || !user.password) {
      throw new EntityNotFoundException('User');
    }

    const secret = this.configService.get('jwtSecret', { infer: true });

    const staff = await this.em.findOne(Staff, {
      user: { id: user.id },
    });

    if (!staff) {
      throw new EntityNotFoundException('Staff');
    }

    if (!bcrypt.compareSync(data.password, user.password)) {
      throw new EntityNotFoundException(data.loginFor);
    }

    const token = signPayload<StaffPayload>(
      {
        type: UserRole.STAFF,
        userId: user.id,
        staffId: staff.id,
        permissions: staff.permissions,
      },
      secret,
      '15d',
    );
    return {
      token,
      user,
    };
  }

  async getMe(userId: string) {
    const user = await this.em.findOne(
      User,
      { id: userId },
      { populate: ['staffs'] },
    );
    if (!user) {
      throw new EntityNotFoundException('User');
    }
    return user;
  }
}
