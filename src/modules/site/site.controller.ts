import { Body, Controller, Post } from '@nestjs/common';
import { SiteService } from './site.service';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { PermissionAction, PermissionResource } from '@/types/permission';
import { Ctx, StaffRequestContext } from '@/common/decorators/ctx.decorator';
import { CreateSiteRequestDto } from './site.dto';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { SUCCESS } from '@/common/constants/successResponse';

@Controller('site')
export class SiteController {
  constructor(private readonly siteService: SiteService) {}

  @Post('')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.EDIT,
  })
  async create(
    @Ctx('staff') ctx: StaffRequestContext,
    @Body() body: CreateSiteRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const site = await this.siteService.create(ctx.data.userId, body);

    return {
      message: SUCCESS.EntityCreated('Site'),
      data: {
        id: site.id,
      },
    };
  }
}
