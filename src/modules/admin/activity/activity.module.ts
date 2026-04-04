import { Module } from '@nestjs/common';
import { AdminActivityController } from './activity.controller';
import { AdminActivityService } from './activity.service';
import { AuthorizationModule } from '../authorization/auhorization.module';

@Module({
  controllers: [AdminActivityController],
  providers: [AdminActivityService],
  imports: [AuthorizationModule],
})
export class ActivityModule {}
