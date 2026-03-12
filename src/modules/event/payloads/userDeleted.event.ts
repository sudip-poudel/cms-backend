import { BaseEvent } from './base.event';

export class UserDeletedEvent extends BaseEvent {
  constructor(input?: Partial<UserDeletedEvent>) {
    super(input);
  }

  userId!: string;

  deletedUserName!: string;

  deletedUserRole!: string;
}
