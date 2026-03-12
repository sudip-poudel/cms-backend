import { BaseEvent } from './base.event';

export class ManagerDeletedEvent extends BaseEvent {
  constructor(input?: Partial<ManagerDeletedEvent>) {
    super(input);
  }

  userId!: string;

  managerName!: string;
}
