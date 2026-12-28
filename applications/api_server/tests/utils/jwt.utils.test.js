import test from 'node:test';
import assert from 'node:assert/strict';

import {
  generate_access_token,
  verify_access_token,
} from '../../src/utils/jwt.utils.js';

test('JWT utilities', async (t) => {
  const user_id = '507f1f77bcf86cd799439011';
  const token_version = 0;

  await t.test('generates a valid access token', async () => {
    const token = await generate_access_token(user_id, token_version);

    assert.equal(typeof token, 'string');
    assert.equal(token.split('.').length, 3);
  });

  await t.test('verifies token claims correctly', async () => {
    const token = await generate_access_token(user_id, token_version);
    const payload = await verify_access_token(token);

    assert.equal(payload.sub, user_id);
    assert.equal(payload.token_version, token_version);
    assert.equal(payload.iss, 'expense-tracker-api');
    assert.equal(payload.aud, 'expense-tracker-client');
    assert.ok(payload.exp > Math.floor(Date.now() / 1000));
  });

  await t.test('rejects a tampered token', async () => {
    const token = await generate_access_token(user_id, token_version);
    const [header, payload, signature] = token.split('.');

    const tampered_payload = `${payload.slice(0, -1)}x`;
    const tampered_token = `${header}.${tampered_payload}.${signature}`;

    await assert.rejects(() => verify_access_token(tampered_token));
  });

  await t.test('rejects an empty token', async () => {
    await assert.rejects(
      () => verify_access_token(''),
      TypeError,
    );
  });

  await t.test('rejects a missing user ID', async () => {
    await assert.rejects(
      () => generate_access_token('', token_version),
      TypeError,
    );
  });

  await t.test('rejects an invalid token version', async () => {
    await assert.rejects(
      () => generate_access_token(user_id, -1),
      TypeError,
    );
  });
});
