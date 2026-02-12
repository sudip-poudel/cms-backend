import { Module } from '@nestjs/common';
import { ManagerJobController } from './job/job.controller';
import { ManagerJobService } from './job/job.service';
import { ManagerController } from './manager.controller';
import { ManagerService } from './manager.service';
import { ManagerIncidentConroller } from './incident/incident.controller';
import { ManagerIncidentService } from './incident/incident.service';
import { ManagerJobRequestController } from './job/jobRequest.controller';
import { JobRequestService } from './job/jobRequest.service';

@Module({
  imports: [],
  controllers: [
    ManagerJobController,
    ManagerController,
    ManagerJobRequestController,
    ManagerIncidentConroller,
  ],
  providers: [
    ManagerJobService,
    ManagerService,
    JobRequestService,
    ManagerIncidentService,
  ],
})
export class ManagerModule {}
