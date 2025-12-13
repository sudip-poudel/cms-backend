import { ACTIVITY_QUEUE } from '@/common/constants/constants';
import { Queue } from 'bullmq';
import { AllEvents, AllEventsMap } from './payloads';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';

const activityEvents: (keyof AllEventsMap)[] = ['jobCreated'];

@Injectable()
export class EventService {
  constructor(
    @InjectQueue(ACTIVITY_QUEUE)
    private activityQueue: Queue<AllEvents, any, keyof AllEventsMap>,
  ) {}

  async emit<Ev extends keyof AllEventsMap>(
    key: Ev,
    payload: AllEventsMap[Ev],
  ) {
    await this.activityQueue.add(key, payload);
  }
}
