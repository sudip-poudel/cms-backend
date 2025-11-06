import { Module } from '@nestjs/common';
import { CustomerController } from './controllers/customer.controller';
import { CustomerService } from './services/customer.service';
import { CustomerJobController } from './controllers/jobs.controller';
import { CustomerJobService } from './services/jobs.service';

@Module({
  controllers: [CustomerController, CustomerJobController],
  providers: [CustomerService, CustomerJobService],
})
export class CustomerModule {}
