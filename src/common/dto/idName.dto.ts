import { IsString, IsUUID } from 'class-validator';

export class IdNameDto {
  @IsUUID()
  id: string;

  @IsString()
  name: string;
}

export class IdDto {
  @IsUUID()
  id: string;
}

export class ManagerIdDto {
  @IsUUID()
  managerId: string;
}

export class UserIdDto {
  @IsUUID()
  userId: string;
}

export class CleanerIdDto {
  @IsUUID()
  cleanerId: string;
}

export class CustomerUserIdDto {
  @IsUUID()
  customerUserId: string;
}

export class CustomerIdDto {
  @IsUUID()
  customerId: string;
}
