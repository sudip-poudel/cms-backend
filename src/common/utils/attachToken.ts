import { CookieOptions, Response } from 'express';
import { AUTH_HEADER, FIFTEEN_DAYS_IN_MS } from '../constants/constants';

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  domain: '.poudelsudeep.com.np',
  secure: process.env.NODE_ENV === 'production' ? true : false,
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  path: '/',
  maxAge: FIFTEEN_DAYS_IN_MS,
};

export const attachTokenResponse = (res: Response, token: string) => {
  res.cookie(AUTH_HEADER, token, cookieOptions);
  return;
};
