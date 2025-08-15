import { EntityManager } from '@mikro-orm/postgresql';
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { from, lastValueFrom, Observable } from 'rxjs';

@Injectable()
export class TransactionInterceptor implements NestInterceptor {
  constructor(private readonly em: EntityManager) {}
  intercept(_context: ExecutionContext, next: CallHandler): Observable<any> {
    return from(
      this.em.transactional(async () => {
        // eslint-disable-next-line
        return await lastValueFrom(next.handle());
      }),
    );
  }
}
