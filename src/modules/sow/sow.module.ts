import { Module } from '@nestjs/common';
import { SowController } from './controllers/sow.controller';
import { SowService } from './services/sow.service';

@Module({
  controllers: [SowController],
  providers: [SowService],
})
export class SowModule {}
