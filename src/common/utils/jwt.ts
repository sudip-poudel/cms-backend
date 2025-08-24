import { UserRole } from '@/types/common';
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

export type AdminPayload = {
  iat?: number;
  exp?: number;
  userId: string;
  type: UserRole.ADMIN;
};

export type GeneralPayload = {
  iat?: number;
  exp?: number;
  userId: string;
  generalId: string;
  type: UserRole.GENERAL;
};

export type ManagerPayload = {
  iat?: number;
  exp?: number;
  userId: string;
  managerId: string;
  type: UserRole.MANAGER;
};

export type AuthPayload = AdminPayload | GeneralPayload | ManagerPayload;
