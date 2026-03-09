import { JobCreatedEvent } from './jobCreated.event';
import { IncidentCreatedEvent } from './incidentCreated.event';
import { IncidentDeletedEvent } from './incidentDeleted.event';
import { IncidentUpdatedEvent } from './incidentUpdated.event';
import { SiteCreatedEvent } from './siteCreated.event';
import { SiteUpdatedEvent } from './siteUpdated.event';
import { ManagerCreatedEvent } from './managerCreated.event';
import { ManagerDeletedEvent } from './managerDeleted.event';
import { ManagerUpdatedEvent } from './managerUpdated.event';
import { JobAssignedEvent } from './jobAssigned.event';

export type ActivityEventsMap = {
  jobCreated: JobCreatedEvent;
  jobAssigned: JobAssignedEvent;
  incidentCreated: IncidentCreatedEvent;
  incidentDeleted: IncidentDeletedEvent;
  incidentUpdated: IncidentUpdatedEvent;
  siteCreated: SiteCreatedEvent;
  siteUpdated: SiteUpdatedEvent;
  managerCreated: ManagerCreatedEvent;
  managerDeleted: ManagerDeletedEvent;
  managerUpdated: ManagerUpdatedEvent;
};

export type ActivityEvents =
  | JobCreatedEvent
  | IncidentCreatedEvent
  | IncidentDeletedEvent
  | IncidentUpdatedEvent
  | SiteCreatedEvent
  | SiteUpdatedEvent
  | ManagerCreatedEvent
  | ManagerDeletedEvent
  | ManagerUpdatedEvent;

export type AllEventsMap = ActivityEventsMap;

export type AllEvents = ActivityEvents;

export * from './jobCreated.event';
export * from './incidentCreated.event';
export * from './incidentDeleted.event';
export * from './incidentUpdated.event';
export * from './siteCreated.event';
export * from './siteUpdated.event';
export * from './managerCreated.event';
export * from './managerDeleted.event';
export * from './managerUpdated.event';
