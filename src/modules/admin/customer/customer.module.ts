import { Module } from '@nestjs/common';
import { AdminCustomerController } from './controllers/customer.controller';
import { AdminCustomerService } from './services/customer.service';

@Module({
  controllers: [AdminCustomerController],
  providers: [AdminCustomerService],
})
export class AdminCustomerModule {}
