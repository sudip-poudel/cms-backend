import { AppConfig } from '@/configuration/config';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CreateNotificationSuccessResponse,
  DefaultApi,
  Notification,
  createConfiguration,
} from '@onesignal/node-onesignal';

export type OneSignalNotificationInput = {
  oneSignalExternalUserId: string;
  title: string;
  message: string;
  data?: Record<string, any>;
};

@Injectable()
export class OnsignalService {
  private readonly logger = new Logger(OnsignalService.name);
  private readonly oneSignalApi: DefaultApi;
  private readonly appId: string;

  constructor(private readonly configService: ConfigService<AppConfig, true>) {
    const appId = this.configService.get('oneSignalAppId', { infer: true });
    const apiKey = this.configService.get('oneSignalApiKey', { infer: true });

    this.appId = appId;

    const configuration = createConfiguration({
      restApiKey: apiKey,
    });

    this.oneSignalApi = new DefaultApi(configuration);
  }

  /**
   * Sends a push notification to a specific user via OneSignal.
   * Note: This SDK version targets users via `include_aliases`.
   * Your app needs to set/maintain an alias for the user (e.g. "external_id").
   */
  async notifyUser(
    input: OneSignalNotificationInput,
  ): Promise<CreateNotificationSuccessResponse | void> {
    try {
      const notification: Notification = {
        app_id: this.appId,
        headings: { en: input.title },
        contents: { en: input.message },
        data: input.data,
        include_aliases: {
          external_id: [input.oneSignalExternalUserId],
        },
      };

      return await this.oneSignalApi.createNotification(notification);
    } catch (error) {
      this.logger.error('Error sending notification via OneSignal', error);
    }
  }
}
