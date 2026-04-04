import { Module } from '@nestjs/common';
import { AdminIncidentConroller } from './incident.controller';
import { AdminIncidentService } from './incident.service';
import { AuthorizationModule } from '../authorization/auhorization.module';

@Module({
  controllers: [AdminIncidentConroller],
  providers: [AdminIncidentService],
  imports: [AuthorizationModule],
})
export class IncidentModule {}
