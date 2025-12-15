import { assign, EntityManager, ref } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { CloudinaryProvider } from './provider/cloudinary.provider';
import { CreateAssetRequestDto, CreateManyAssetsRequestDto } from './asset.dto';
import { Asset, User } from '@/entities';
import { parse } from 'path';
import { EntityNotFoundException } from '@/common/error/common.errors';

@Injectable()
export class AssetService {
  constructor(
    private readonly em: EntityManager,
    private readonly cloudinary: CloudinaryProvider,
  ) {}
  async create(data: CreateAssetRequestDto) {
    const asset = new Asset();
    const fileName = data.file.originalname ?? data.file.filename;
    const { name, ext } = parse(fileName);
    const uniqueFileName = `${name}-${Date.now()}${ext}`;
    const imageData = await this.cloudinary.upload(
      data.assetFor,
      data.file.buffer,
    );
    assign(asset, {
      name: uniqueFileName,
      assetType: data.assetType,
      assetFor: data.assetFor,
      url: imageData.url,
      publicId: imageData.publicId,
      user: data.userId ? this.em.getReference(User, data.userId) : null,
    });

    await this.em.persist(asset).flush();
    return asset;
  }

  async createMany(data: CreateManyAssetsRequestDto): Promise<Asset[]> {
    const assets = await Promise.all(
      data.files.flatMap(async (assetData) => {
        const asset = new Asset();
        const fileName = assetData.originalname ?? assetData.filename;
        const { name, ext } = parse(fileName);
        const uniqueFileName = `${name}-${Date.now()}${ext}`;
        const imageData = await this.cloudinary.upload(
          data.assetFor,
          assetData.buffer,
        );
        return assign(asset, {
          name: uniqueFileName,
          assetType: data.assetType,
          url: imageData.url,
          publicId: imageData.publicId,
          assetFor: data.assetFor,
          user: data.userId ? this.em.getReference(User, data.userId) : null,
        });
      }),
    );

    await this.em.persistAndFlush(assets);
    return assets;
  }

  /**
   * Soft delete an asset
   * @param userId - ID of the user performing the deletion.
   * @param id - ID of the asset to be deleted.
   */
  async delete(userId: string, id: string) {
    const asset = await this.em.findOne(Asset, { id });
    if (!asset) {
      throw new EntityNotFoundException('Asset');
    }
    // await this.cloudinary.delete(asset.publicId);
    asset.deletedAt = new Date();
    asset.deletedBy = ref(this.em.getReference(User, userId));
    await this.em.flush();
    return asset;
  }
}
