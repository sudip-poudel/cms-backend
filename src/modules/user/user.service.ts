import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { EntityManager, Transactional } from '@mikro-orm/core';
import { User } from '@/entities';

@Injectable()
export class UserService {
  constructor(private em: EntityManager) {}
  async create(createUserDto: CreateUserDto) {
    const user = this.em.create(User, {
      fullName: createUserDto.fullName,
    });
    await this.em.flush();
    await this.findAll();
  }

  async findAll() {
    await this.em.getRepository(User).findOneOrFail({
      id: 'fljasl',
    });
  }

  async findOne(id: number) {}

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
