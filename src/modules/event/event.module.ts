import { Global, Module } from '@nestjs/common';
import { EventService } from './event.service';
import { BullModule } from '@nestjs/bullmq';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ACTIVITY_QUEUE } from '@/common/constants/constants';
import { BullBoardModule } from '@bull-board/nestjs';

@Global()
@Module({
  imports: [
    BullModule.registerQueue({
      name: ACTIVITY_QUEUE,
    }),

    BullBoardModule.forFeature({
      name: ACTIVITY_QUEUE,
      adapter: BullMQAdapter,
    }),
  ],

  controllers: [],
  providers: [EventService],
  exports: [EventService],
})
export class EventModule {}
