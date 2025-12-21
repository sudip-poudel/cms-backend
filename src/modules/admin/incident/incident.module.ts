import { Module } from '@nestjs/common';
import { AdminIncidentConroller } from './incident.controller';
import { AdminIncidentService } from './incident.service';

@Module({
  controllers: [AdminIncidentConroller],
  providers: [AdminIncidentService],
})
export class IncidentModule {}
