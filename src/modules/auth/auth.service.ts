import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { LoginFor, LoginUserRequestDto } from './auth.dto';
import { User } from '@/entities';
import bcrypt from 'bcrypt';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { AppConfig } from '@/configuration/config';
import { ConfigService } from '@nestjs/config';
import { signPayload, StaffPayload } from '@/common/utils/jwt';
import { UserRole } from '@/types/common';
import { Staff } from '@/entities/staff.entity';
import { PermissionRecource } from '@/types/permission';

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
      permissions: { recource: PermissionRecource.MANAGER },
    });
    if (!staff) {
      throw new EntityNotFoundException('Manager');
    }

    if (!bcrypt.compareSync(data.password, user.password)) {
      throw new EntityNotFoundException('Manager');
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

  private hashPassword(password: string): string {
    return bcrypt.hashSync(
      password,
      this.configService.get('bcryptSalt', { infer: true }),
    );
  }
}
