import { Provider } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_KEY } from './common/constants/constants';

export const RedisProvider: Provider = {
  provide: REDIS_KEY,
  useFactory: () => {
    return new Redis({
      host: process.env.REDIS_HOST,
      port: parseInt(process.env.REDIS_PORT, 10),
    });
  },
};
