import { CookieOptions } from 'express';

export const jwtConstants = {
  accessTokenKey: 'ACCESS_TOKEN_KEY',
  defaultSecret: 'secret',
  expiresInKey: 'JWT_EXPIRES_IN',
  defaultExpiresIn: '1h',
};

const COOKIE_MAX_AGE = 60 * 60 * 1000; // 1 hour in ms

export const isProduction = process.env.NODE_ENV === 'production';

export const authConstants = {
  cookieName: 'accessToken',
  cookieMaxAge: COOKIE_MAX_AGE,
  getCookieOptions: (isProd: boolean = isProduction): CookieOptions => ({
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: COOKIE_MAX_AGE,
  }),
};
