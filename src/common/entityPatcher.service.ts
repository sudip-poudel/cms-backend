import { Injectable, Type } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  DIFF_KEY_TRANSFORMER,
  DIFF_VALUE_TRANSFORMER,
  DiffKeyTransformerProp,
  DiffValueTransformerProp,
  PrimitiveType,
} from './decorators';
import { BaseEntity } from '@/entities/base.entity';
import { ConnectionService } from '@/connection.service';
import { AnyEntity } from '@mikro-orm/core';

export type InputPatch<T> = { [K in keyof T]?: T[K] | null };
export type EntityDiff<T> = {
  key: keyof T;
  from: PrimitiveType;
  to: PrimitiveType;
};

@Injectable()
export class EntityPatcherService {
  constructor(
    private connection: ConnectionService,
    private reflector: Reflector,
  ) {}

  patch<T extends BaseEntity, I extends InputPatch<T>>(
    entity: T,
    input: I,
  ): void {
    for (const key of Object.keys(entity)) {
      const newValue = input[key as keyof T];
      if (newValue !== undefined && key !== 'id') {
        entity[key as keyof T] = newValue as any;
      }
    }
  }

  patchAndGenerateDiff<T extends BaseEntity, I extends InputPatch<T>>(
    entity: T,
    input: I,
  ): EntityDiff<T>[] {
    const diff: EntityDiff<T>[] = [];

    for (const key of Object.keys(entity) as (keyof T)[]) {
      const newValue = input[key];
      const oldValue = entity[key];
      if (newValue !== undefined && key !== 'id') {
        entity[key] = newValue as any;
      }

      if (
        this.isPrimitiveType(oldValue) &&
        this.isPrimitiveType(newValue) &&
        oldValue !== newValue
      ) {
        diff.push({
          key,
          from: oldValue,
          to: newValue,
        });
      }
    }

    return diff;
  }

  async transformDiffToText<T extends BaseEntity>(
    entity: Type<T>,
    diff: EntityDiff<T>[],
  ): Promise<string> {
    const finalKeyFromTo: {
      key: string;
      from: PrimitiveType;
      to: PrimitiveType;
    }[] = [];

    for (const d of diff) {
      const keyTransformer = this.reflector.get<
        DiffKeyTransformerProp | undefined
      >(`${DIFF_KEY_TRANSFORMER}${d.key.toString()}`, entity.prototype);
      const valueTransformer = this.reflector.get<
        DiffValueTransformerProp<T> | undefined
      >(`${DIFF_VALUE_TRANSFORMER}${d.key.toString()}`, entity.prototype);

      if (keyTransformer?.type === 'disabled') {
        continue;
      }

      let key: string = d.key.toString();
      let from: PrimitiveType = d.from;
      let to: PrimitiveType = d.to;

      if (keyTransformer) {
        if (keyTransformer.type === 'fixed') {
          key = keyTransformer.value;
        }
      }

      if (valueTransformer) {
        from = await this.transformValue(valueTransformer, d.from);
        to = await this.transformValue(valueTransformer, d.to);
      }

      finalKeyFromTo.push({ key, from, to });
    }

    return finalKeyFromTo
      .map((d) => {
        const fromHasValue =
          d.from !== null && d.from !== undefined && d.from !== '';
        const toHasValue = d.to !== null && d.to !== undefined && d.to !== '';

        if (fromHasValue && toHasValue) {
          return `${d.key} from ${d.from} to ${d.to}`;
        } else if (fromHasValue && !toHasValue) {
          return `${d.key} from ${d.from} to None`;
        } else if (!fromHasValue && toHasValue) {
          return `${d.key} to ${d.to}`;
        } else if (!fromHasValue && !toHasValue) {
          return d.key;
        } else {
          return '';
        }
      })
      .join(', ');
  }

  private async transformValue<T extends AnyEntity>(
    valueTransformer: DiffValueTransformerProp<T>,
    value: PrimitiveType,
  ): Promise<PrimitiveType> {
    if (valueTransformer.type === 'fixed') {
      return valueTransformer.value;
    } else if (valueTransformer.type === 'transform') {
      return valueTransformer.fn(value);
    } else if (valueTransformer.type === 'relation') {
      if (!value) return;
      if (typeof valueTransformer.property === 'string') {
        const obj = await this.connection
          .getRepository<T>(undefined, valueTransformer.entity())
          .findOne({
            where: { id: value } as any,
            select: {
              id: true,
              [valueTransformer.property]: true,
            } as any,
            ...valueTransformer.findOptions,
          })
          .catch(() => null);

        return obj ? obj[valueTransformer.property]?.toString() : null;
      } else if (typeof valueTransformer.property === 'function') {
        const obj = await this.connection
          .getRepository<T>(undefined, valueTransformer.entity())
          .findOne({
            where: { id: value } as any,
            ...valueTransformer.findOptions,
          })
          .catch(() => null);

        return obj ? valueTransformer.property(obj) : null;
      }
    }

    return null;
  }

  private isPrimitiveType(newValue: any): newValue is PrimitiveType {
    return (
      !Array.isArray(newValue) &&
      typeof newValue !== 'symbol' &&
      typeof newValue !== 'function' &&
      typeof newValue !== 'undefined' &&
      !(typeof newValue === 'object' && newValue !== null)
    );
  }
}
