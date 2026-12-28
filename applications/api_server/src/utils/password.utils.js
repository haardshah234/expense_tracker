import {
  randomBytes,
  scrypt,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const scrypt_async = promisify(scrypt);

const SCRYPT_PARAMETERS = Object.freeze({
  N: 32768,
  r: 8,
  p: 1,
  key_length: 64,
  salt_length: 16,
  max_memory: 64 * 1024 * 1024,
});

export const hash_password = async (password) => {
  if (typeof password !== 'string' || password.length === 0) {
    throw new TypeError('Password must be a non-empty string.');
  }

  const salt = randomBytes(SCRYPT_PARAMETERS.salt_length);

  const derived_key = await scrypt_async(
    password,
    salt,
    SCRYPT_PARAMETERS.key_length,
    {
      N: SCRYPT_PARAMETERS.N,
      r: SCRYPT_PARAMETERS.r,
      p: SCRYPT_PARAMETERS.p,
      maxmem: SCRYPT_PARAMETERS.max_memory,
    },
  );

  return [
    'scrypt',
    SCRYPT_PARAMETERS.N,
    SCRYPT_PARAMETERS.r,
    SCRYPT_PARAMETERS.p,
    salt.toString('base64url'),
    derived_key.toString('base64url'),
  ].join('$');
};

export const verify_password = async (password, stored_hash) => {
  if (
    typeof password !== 'string' ||
    typeof stored_hash !== 'string'
  ) {
    return false;
  }

  const parts = stored_hash.split('$');

  if (parts.length !== 6 || parts[0] !== 'scrypt') {
    return false;
  }

  const [, N, r, p, encoded_salt, encoded_key] = parts;

  if (
    Number(N) !== SCRYPT_PARAMETERS.N ||
    Number(r) !== SCRYPT_PARAMETERS.r ||
    Number(p) !== SCRYPT_PARAMETERS.p
  ) {
    return false;
  }

  try {
    const salt = Buffer.from(encoded_salt, 'base64url');
    const stored_key = Buffer.from(encoded_key, 'base64url');

    if (
      salt.length !== SCRYPT_PARAMETERS.salt_length ||
      stored_key.length !== SCRYPT_PARAMETERS.key_length
    ) {
      return false;
    }

    const derived_key = await scrypt_async(
      password,
      salt,
      SCRYPT_PARAMETERS.key_length,
      {
        N: SCRYPT_PARAMETERS.N,
        r: SCRYPT_PARAMETERS.r,
        p: SCRYPT_PARAMETERS.p,
        maxmem: SCRYPT_PARAMETERS.max_memory,
      },
    );

    return timingSafeEqual(stored_key, derived_key);
  } catch {
    return false;
  }
};
