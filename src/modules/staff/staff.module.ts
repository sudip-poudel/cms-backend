import { Module } from '@nestjs/common';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';
import { StaffJobModule } from './job/job.module';
import { StaffIncidentConroller } from './incident/incident.controller';
import { StaffIncidentService } from './incident/incident.service';
import { AssetModule } from '../asset/asset.module';

@Module({
  imports: [StaffJobModule, AssetModule],
  controllers: [StaffController, StaffIncidentConroller],
  providers: [StaffService, StaffIncidentService],
})
export class StaffModule {}
