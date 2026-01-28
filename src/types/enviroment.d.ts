declare global {
  namespace NodeJS {
    interface ProcessEnv {
      BULL_BOARD_PASSWORD: string;
      NODE_ENV: 'dev' | 'production' | 'test';
      DOCS_PASSWORD: string;
      PORT?: string;
      DB_URL: string;
      JWT_SECRET: string;
      BCRYPT_SALT: number;
      REDIS_URL?: string;
      REDIS_HOST: string;
      REDIS_PORT: string;
      REDIS_PASSWORD: string;
      LOG_LEVEL?: 'info' | 'warn' | 'error' | 'debug';
      CORS_ALLOWED_DOMAINS: string;
      ADMIN_EMAIL: string;
      ADMIN_PASSWORD: string;
      CLOUDINARY_CLOUD_NAME: string;
      CLOUDINARY_API_KEY: string;
      CLOUDINARY_API_SECRET: string;
      SMTP_HOST: string;
      SMTP_PORT: number;
      SMTP_USER: string;
      SMTP_PASS: string;
      SENDER_EMAIL: string;
      ONESIGNAL_APP_ID: string;
      ONESIGNAL_API_KEY: string;
    }
  }
}

export {};
