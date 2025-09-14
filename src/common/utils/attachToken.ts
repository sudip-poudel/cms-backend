import { CookieOptions, Response } from 'express';
import { AUTH_HEADER, FIFTEEN_DAYS_IN_MS } from '../constants/constants';

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'none',
  path: '/',
  maxAge: FIFTEEN_DAYS_IN_MS,
};

export const attachTokenResponse = (res: Response, token: string) => {
  res.setHeader(AUTH_HEADER, token);
  res.cookie(AUTH_HEADER, token, cookieOptions);
  return;
};
