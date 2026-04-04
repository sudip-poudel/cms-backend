import { Module } from '@nestjs/common';
import { AdminCustomerController } from './controllers/customer.controller';
import { AdminCustomerService } from './services/customer.service';
import { AuthorizationModule } from '../authorization/auhorization.module';

@Module({
  controllers: [AdminCustomerController],
  providers: [AdminCustomerService],
  imports: [AuthorizationModule],
})
export class AdminCustomerModule {}
