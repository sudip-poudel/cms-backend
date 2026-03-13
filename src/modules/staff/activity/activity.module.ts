import { Module } from '@nestjs/common';
import { StaffActivityController } from './activity.controller';
import { StaffActivityService } from './activity.service';

@Module({
  controllers: [StaffActivityController],
  providers: [StaffActivityService],
})
export class ActivityModule {}
