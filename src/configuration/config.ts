import { instanceToPlain, plainToInstance } from 'class-transformer';
import { ConfigDto } from './config.dto';
import { validate } from 'class-validator';

export type AppConfig = ConfigDto;

export default async (): Promise<ConfigDto> => {
  const val: AppConfig = {
    nodeEnv: process.env.NODE_ENV,
    queueUiPassword: process.env.BULL_BOARD_PASSWORD,
    docsPassword: process.env.DOCS_PASSWORD,
    url: {
      dbUrl: process.env.DB_URL,
      redisUrl: process.env.REDIS_URL,
      redisPort: process.env.REDIS_PORT,
    },
    mailConfig: {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
      senderMail: process.env.SENDER_EMAIL,
    },
    bcryptSalt: process.env.BCRYPT_SALT,
    jwtSecret: process.env.JWT_SECRET,
    corsOrigin: JSON.parse(process.env.CORS_ALLOWED_DOMAINS),
    admin: {
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    },
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      apiSecret: process.env.CLOUDINARY_API_SECRET,
    },
    oneSignalAppId: process.env.ONESIGNAL_APP_ID,
    oneSignalApiKey: process.env.ONESIGNAL_API_KEY,
  };

  const transformedVal = plainToInstance(ConfigDto, instanceToPlain(val));

  const errors = await validate(transformedVal);

  if (errors.length > 0) {
    console.warn('Environment validation error:');
    console.error(
      errors,
      new Error(`Configuration validation error: ${JSON.stringify(errors)}`),
    );
    process.exit(1);
  }

  return transformedVal;
};
