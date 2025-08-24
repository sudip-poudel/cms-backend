declare global {
  namespace NodeJS {
    interface ProcessEnv {
      PORT?: string;
      DB_URL: string;
      JWT_SECRET: string;
      BCRYPT_SALT: string;
      REDIS_URL?: string;
      REDIS_PORT?: string;
      REDIS_PASSWORD?: string;
      LOG_LEVEL?: 'info' | 'warn' | 'error' | 'debug';
      CORS_ALLOWED_DOMAINS: string;
      ADMIN_EMAIL: string;
      ADMIN_PASSWORD: string;
    }
  }
}

export {};
