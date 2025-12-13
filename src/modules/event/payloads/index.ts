import { JobCreatedEvent } from './jobCreated.event';

export type ActivityEventsMap = {
  jobCreated: JobCreatedEvent;
};

export type ActivityEvents = JobCreatedEvent;

export type AllEventsMap = ActivityEventsMap;

export type AllEvents = ActivityEvents;

export * from './jobCreated.event';
