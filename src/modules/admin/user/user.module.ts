import { Module } from '@nestjs/common';
import { AdminUserService } from './user.service';
import { AdminUserController } from './user.controller';
import { AssetModule } from '../../asset/asset.module';

@Module({
  controllers: [AdminUserController],
  providers: [AdminUserService],
  imports: [AssetModule],
})
export class UserModule {}
