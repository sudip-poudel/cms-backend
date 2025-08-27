import { AppConfig } from '@/configuration/config';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 } from 'cloudinary';
import { Readable } from 'stream';

export const CLOUDINARY = 'cloudinary';

@Injectable()
export class CloudinaryProvider {
  constructor(private readonly configService: ConfigService<AppConfig, true>) {
    this.init();
  }

  async upload(
    folder: string,
    buffer: Buffer,
  ): Promise<{ url: string; publicId: string; tags: string[] }> {
    return new Promise((resolve, reject) => {
      const uploadStream = v2.uploader.upload_stream(
        {
          resource_type: 'auto',
          use_filename: true,
          folder: folder,
        },
        (error, result) => {
          if (error || !result) {
            console.error('Cloudinary upload error:', error);
            reject(new Error('Cloudinary upload failed'));
            return;
          }
          return resolve({
            url: result.secure_url,
            publicId: result.public_id,
            tags: result.tags,
          });
        },
      );
      Readable.from(buffer).pipe(uploadStream);
    });
  }

  async delete(publicId: string): Promise<void> {
    try {
      const response: { result?: 'ok' } = await v2.uploader.destroy(publicId, {
        resource_type: 'auto',
      });
      if (response.result !== 'ok') {
        console.error('Cloudinary delete error:', response);
        throw new Error('Cloudinary delete failed');
      }
      return;
    } catch (error) {
      console.error('Cloudinary delete error:', error);
      throw new Error('Cloudinary delete failed');
    }
  }

  private init() {
    return v2.config({
      cloud_name: this.configService.get('cloudinary.cloudName', {
        infer: true,
      }),
      api_key: this.configService.get('cloudinary.apiKey', { infer: true }),
      api_secret: this.configService.get('cloudinary.apiSecret', {
        infer: true,
      }),
    });
  }
}
