import { JobCreatedEvent } from './jobCreated.event';
import { JobUpdatedEvent } from './jobUpdated.event';
import { JobDeletedEvent } from './jobDeleted.event';
import { JobAssignedEvent } from './jobAssigned.event';
import { CustomerCreatedEvent } from './customerCreated.event';
import { CustomerUpdatedEvent } from './customerUpdated.event';
import { CustomerDeletedEvent } from './customerDeleted.event';
import { IncidentCreatedEvent } from './incidentCreated.event';
import { IncidentDeletedEvent } from './incidentDeleted.event';
import { IncidentUpdatedEvent } from './incidentUpdated.event';
import { SiteCreatedEvent } from './siteCreated.event';
import { SiteUpdatedEvent } from './siteUpdated.event';
import { SiteDeletedEvent } from './siteDeleted.event';
import { ManagerCreatedEvent } from './managerCreated.event';
import { ManagerDeletedEvent } from './managerDeleted.event';
import { ManagerUpdatedEvent } from './managerUpdated.event';
import { CleanerCreatedEvent } from './cleanerCreated.event';
import { CleanerUpdatedEvent } from './cleanerUpdated.event';
import { CleanerDeletedEvent } from './cleanerDeleted.event';
import { CustomerUserCreatedEvent } from './customerUserCreated.event';
import { CustomerUserUpdatedEvent } from './customerUserUpdated.event';
import { CustomerUserDeletedEvent } from './customerUserDeleted.event';
import { UserDeletedEvent } from './userDeleted.event';

export type ActivityEventsMap = {
  jobCreated: JobCreatedEvent;
  jobUpdated: JobUpdatedEvent;
  jobAssigned: JobAssignedEvent;
  jobDeleted: JobDeletedEvent;
  customerCreated: CustomerCreatedEvent;
  customerUpdated: CustomerUpdatedEvent;
  customerDeleted: CustomerDeletedEvent;
  incidentCreated: IncidentCreatedEvent;
  incidentUpdated: IncidentUpdatedEvent;
  incidentDeleted: IncidentDeletedEvent;
  siteCreated: SiteCreatedEvent;
  siteUpdated: SiteUpdatedEvent;
  siteDeleted: SiteDeletedEvent;
  managerCreated: ManagerCreatedEvent;
  managerUpdated: ManagerUpdatedEvent;
  managerDeleted: ManagerDeletedEvent;
  cleanerCreated: CleanerCreatedEvent;
  cleanerUpdated: CleanerUpdatedEvent;
  cleanerDeleted: CleanerDeletedEvent;
  customerUserCreated: CustomerUserCreatedEvent;
  customerUserUpdated: CustomerUserUpdatedEvent;
  customerUserDeleted: CustomerUserDeletedEvent;
  userDeleted: UserDeletedEvent;
};

export type ActivityEvents =
  | JobCreatedEvent
  | JobUpdatedEvent
  | JobDeletedEvent
  | JobAssignedEvent
  | CustomerCreatedEvent
  | CustomerUpdatedEvent
  | CustomerDeletedEvent
  | IncidentCreatedEvent
  | IncidentUpdatedEvent
  | IncidentDeletedEvent
  | SiteCreatedEvent
  | SiteUpdatedEvent
  | SiteDeletedEvent
  | ManagerCreatedEvent
  | ManagerUpdatedEvent
  | ManagerDeletedEvent
  | CleanerCreatedEvent
  | CleanerUpdatedEvent
  | CleanerDeletedEvent
  | CustomerUserCreatedEvent
  | CustomerUserUpdatedEvent
  | CustomerUserDeletedEvent
  | UserDeletedEvent;

export type AllEventsMap = ActivityEventsMap;

export type AllEvents = ActivityEvents;

export * from './jobCreated.event';
export * from './jobUpdated.event';
export * from './jobDeleted.event';
export * from './jobAssigned.event';
export * from './customerCreated.event';
export * from './customerUpdated.event';
export * from './customerDeleted.event';
export * from './incidentCreated.event';
export * from './incidentUpdated.event';
export * from './incidentDeleted.event';
export * from './siteCreated.event';
export * from './siteUpdated.event';
export * from './siteDeleted.event';
export * from './managerCreated.event';
export * from './managerUpdated.event';
export * from './managerDeleted.event';
export * from './cleanerCreated.event';
export * from './cleanerUpdated.event';
export * from './cleanerDeleted.event';
export * from './customerUserCreated.event';
export * from './customerUserUpdated.event';
export * from './customerUserDeleted.event';
export * from './userDeleted.event';
