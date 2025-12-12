import { Module } from '@nestjs/common';
import { StaffIncidentConroller } from './incident.controller';
import { StaffIncidentService } from './incident.service';

@Module({
  imports: [],
  controllers: [StaffIncidentConroller],
  providers: [StaffIncidentService],
})
export class StaffIncidentModule {}
