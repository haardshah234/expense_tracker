import { SignJWT, jwtVerify } from 'jose';

import { environment_config } from '../config/environment_config.js';

const JWT_SECRET = new TextEncoder().encode(
  environment_config.JWT_SECRET,
);

const JWT_ISSUER = 'expense-tracker-api';
const JWT_AUDIENCE = 'expense-tracker-client';
const ACCESS_TOKEN_EXPIRY = '15m';

export const generate_access_token = async (
  user_id,
  token_version,
) => {
  if (!user_id) {
    throw new TypeError('User ID is required to generate an access token.');
  }

  if (!Number.isSafeInteger(token_version) || token_version < 0) {
    throw new TypeError('A valid token version is required.');
  }

  return new SignJWT({
    token_version,
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(user_id.toString())
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRY)
    .sign(JWT_SECRET);
};

export const verify_access_token = async (token) => {
  if (typeof token !== 'string' || token.length === 0) {
    throw new TypeError('A valid access token is required.');
  }

  const { payload } = await jwtVerify(token, JWT_SECRET, {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  return payload;
};