import { UserRole } from '@/types/common';
import { Permission } from '@/types/permission';
import { sign, SignOptions, verify } from 'jsonwebtoken';

export function signPayload<T extends AuthPayload>(
  payload: T,
  secret: string,
  expiresIn: SignOptions['expiresIn'],
) {
  return sign(payload, secret, {
    expiresIn,
  });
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

export type StaffPayload = {
  iat?: number;
  exp?: number;
  userId: string;
  staffId: string;
  type: UserRole.STAFF;
  permissions: Permission[];
};

export type UserPayload = {
  iat?: number;
  exp?: number;
  userId: string;
  type: UserRole.USER;
};

export type AuthPayload = StaffPayload | UserPayload;
