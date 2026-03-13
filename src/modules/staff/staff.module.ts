import { Module } from '@nestjs/common';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';
import { StaffJobModule } from './job/job.module';
import { StaffIncidentConroller } from './incident/incident.controller';
import { StaffIncidentService } from './incident/incident.service';
import { AssetModule } from '../asset/asset.module';
import { StaffActivityController } from './activity/activity.controller';
import { StaffActivityService } from './activity/activity.service';

@Module({
  imports: [StaffJobModule, AssetModule, StaffModule],
  controllers: [
    StaffController,
    StaffIncidentConroller,
    StaffActivityController,
  ],
  providers: [StaffService, StaffIncidentService, StaffActivityService],
})
export class StaffModule {}
