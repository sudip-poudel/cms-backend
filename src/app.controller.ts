import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { Require } from './common/decorators/requiredRole.decorator';
import { UserRole } from './types/common';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Require()
  getHello(): string {
    return this.appService.getHello();
  }
}
