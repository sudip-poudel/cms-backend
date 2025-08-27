import { IsNotEmpty, IsUUID } from 'class-validator';
import { EnumProperty } from 'src/common/decorators/enum.decorator';
import { Optional } from 'src/common/decorators/optional.decorator';
import { AssetFor, AssetType } from 'src/entities';

export class CreateAssetRequestDto {
  @IsNotEmpty()
  file: Express.Multer.File;

  @EnumProperty(AssetType)
  assetType: AssetType;

  @EnumProperty(AssetFor)
  assetFor: AssetFor;

  @IsUUID()
  @Optional()
  itemId?: string;

  @IsUUID()
  @Optional()
  userId?: string;

  @IsUUID()
  @Optional()
  categoryId?: string;
}
export class CreateManyAssetsRequestDto {
  @IsNotEmpty()
  files: Express.Multer.File[];

  @EnumProperty(AssetType)
  assetType: AssetType;

  @EnumProperty(AssetFor)
  assetFor: AssetFor;

  @IsUUID()
  @Optional()
  itemId?: string;

  @IsUUID()
  @Optional()
  userId?: string;

  @IsUUID()
  @Optional()
  categoryId?: string;
}
