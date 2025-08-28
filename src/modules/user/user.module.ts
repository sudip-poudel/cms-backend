import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { AssetModule } from '../asset/asset.module';

@Module({
  controllers: [UserController],
  providers: [UserService],
  imports: [AssetModule],
})
export class UserModule {}
