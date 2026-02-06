import { UserRole } from '@/entities/types/user';
import { sign, SignOptions, verify } from 'jsonwebtoken';

export function signPayload<T extends AuthPayload>(
  payload: T,
  secret: string,
  options: SignOptions,
) {
  return sign(payload, secret, options);
}

export function decodePayload<T>(
  token: string,
  secret: string,
): { valid: true; data: T } | { valid: false; data: null; error: any } {
  try {
    const data = verify(token, secret);

    return { valid: true, data: data as T };
  } catch (error) {
    return { valid: false, data: null, error };
  }
}

export type CustomerPayload = {
  iat?: number;
  exp?: number;
  userId: string;
  customerUserId: string;
  customerId: string;
  type: UserRole.CUSTOMER_MANAGER;
};

export type UserPayload =
  | {
      iat?: number;
      exp?: number;
      userId: string;
      managerId: string;
      type: UserRole.MANAGER;
    }
  | {
      iat?: number;
      exp?: number;
      userId: string;
      cleanerId: string;
      type: UserRole.CLEANER;
    }
  | {
      iat?: number;
      exp?: number;
      userId: string;
      customerUserId: string;
      customerId: string;
      type: UserRole.CUSTOMER_MANAGER;
    }
  | {
      iat?: number;
      exp?: number;
      userId: string;
      type: UserRole.ADMIN;
    };

export type AuthPayload = UserPayload | CustomerPayload;
