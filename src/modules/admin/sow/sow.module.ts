import { Module } from '@nestjs/common';
import { AdminSowController } from './controllers/sow.controller';
import { AdminSowService } from './services/sow.service';
import { AdminSowGroupController } from './controllers/sowGroup.controller';
import { AdminSowGroupService } from './services/sowGroup.service';

@Module({
  controllers: [AdminSowController, AdminSowGroupController],
  providers: [AdminSowService, AdminSowGroupService],
})
export class SowModule {}
