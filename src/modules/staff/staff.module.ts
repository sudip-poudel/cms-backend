import { Module } from '@nestjs/common';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';
import { StaffJobModule } from './job/job.module';

@Module({
  imports: [StaffJobModule],
  controllers: [StaffController],
  providers: [StaffService],
})
export class StaffModule {}
