import { Provider } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_KEY } from './common/constants/constants';

export const RedisProvider: Provider = {
  provide: REDIS_KEY,
  useFactory: () => {
    return new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  },
};
