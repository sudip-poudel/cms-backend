import { Module } from '@nestjs/common';
import { ManagerJobController } from './job/job.controller';
import { ManagerJobService } from './job/job.service';
import { ManagerController } from './manager.controller';
import { ManagerService } from './manager.service';

@Module({
  imports: [],
  controllers: [ManagerJobController, ManagerController],
  providers: [ManagerJobService, ManagerService],
})
export class ManagerModule {}
