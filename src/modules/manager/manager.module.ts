import { Module } from '@nestjs/common';
import { ManagerJobController } from './job/job.controller';
import { ManagerJobService } from './job/job.service';
import { ManagerController } from './manager.controller';
import { ManagerService } from './manager.service';
import { ManagerIncidentConroller } from './incident/incident.controller';
import { ManagerIncidentService } from './incident/incident.service';

@Module({
  imports: [],
  controllers: [
    ManagerJobController,
    ManagerController,
    ManagerIncidentConroller,
  ],
  providers: [ManagerJobService, ManagerService, ManagerIncidentService],
})
export class ManagerModule {}
