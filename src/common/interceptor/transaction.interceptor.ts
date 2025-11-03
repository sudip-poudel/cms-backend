import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, catchError, concatMap, finalize } from 'rxjs';
import { RequestContext } from '../requestContext';
import { ENTITIY_MANAGER_KEY } from '@/connection.service';
import { EntityManager } from '@mikro-orm/postgresql';

@Injectable()
export class TransactionInterceptor implements NestInterceptor {
  constructor(private dataSource: EntityManager) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Promise<Observable<any>> {
    const ctx = new RequestContext(context);

    await this.dataSource.begin();
    (ctx as any)[ENTITIY_MANAGER_KEY] = this.dataSource;

    return next.handle().pipe(
      concatMap(async (data) => {
        await this.dataSource.commit();

        return data;
      }),
      catchError(async (err) => {
        await this.dataSource.rollback();
        throw err;
      }),
      finalize(() => {}),
    );
  }
}
