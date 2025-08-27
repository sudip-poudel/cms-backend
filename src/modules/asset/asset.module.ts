import { Module } from '@nestjs/common';
import { AssetService } from './asset.service';
import { CloudinaryProvider } from './provider/cloudinary.provider';

@Module({
  providers: [AssetService, CloudinaryProvider],
  exports: [AssetService],
})
export class AssetModule {}
