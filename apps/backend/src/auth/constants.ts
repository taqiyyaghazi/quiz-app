export const jwtConstants = {
  accessTokenKey: 'ACCESS_TOKEN_KEY',
  defaultSecret: 'secret',
  expiresInKey: 'JWT_EXPIRES_IN',
  defaultExpiresIn: '1h',
};

export const authConstants = {
  cookieName: 'accessToken',
  cookieMaxAge: 60 * 60 * 1000, // 1 hour in ms
};

