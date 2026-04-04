import { Module } from '@nestjs/common';
import { AuthorizationService } from './auhorization.service';

@Module({
  providers: [AuthorizationService],
  exports: [AuthorizationService],
})
export class AuthorizationModule {}
