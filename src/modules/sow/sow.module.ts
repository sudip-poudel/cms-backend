import { Module } from '@nestjs/common';
import { SowController } from './controllers/sow.controller';
import { SowService } from './services/sow.service';
import { SowGroupController } from './controllers/sowGroup.controller';
import { SowGroupService } from './services/sowGroup.service';

@Module({
  controllers: [SowController, SowGroupController],
  providers: [SowService, SowGroupService],
})
export class SowModule {}
