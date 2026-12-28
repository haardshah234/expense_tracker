import test from 'node:test';
import assert from 'node:assert/strict';

import {
  hash_password,
  verify_password,
} from '../../src/utils/password.utils.js';

test('password hashing', async (t) => {
  const password = 'TestPassword@2026';

  await t.test('generates different hashes for the same password', async () => {
    const first_hash = await hash_password(password);
    const second_hash = await hash_password(password);

    assert.notEqual(first_hash, second_hash);
  });

  await t.test('verifies the correct password', async () => {
    const password_hash = await hash_password(password);

    assert.equal(
      await verify_password(password, password_hash),
      true,
    );
  });

  await t.test('rejects an incorrect password', async () => {
    const password_hash = await hash_password(password);

    assert.equal(
      await verify_password('WrongPassword@2026', password_hash),
      false,
    );
  });

  await t.test('rejects malformed hashes', async () => {
    assert.equal(
      await verify_password(password, 'invalid-hash'),
      false,
    );
  });

  await t.test('rejects empty passwords during hashing', async () => {
    await assert.rejects(
      () => hash_password(''),
      TypeError,
    );
  });
});
