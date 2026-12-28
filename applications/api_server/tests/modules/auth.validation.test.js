import test from 'node:test';
import assert from 'node:assert/strict';

import {
  registration_schema,
  login_schema,
} from '../../src/modules/auth/auth.validation.js';

test('authentication validation schemas', async (t) => {
  await t.test('accepts valid registration data', () => {
    const result = registration_schema.safeParse({
      first_name: 'Test',
      last_name: 'User',
      email: 'TEST@EXAMPLE.COM',
      password: 'StrongPassword@2026',
    });

    assert.equal(result.success, true);
    assert.equal(result.data.email, 'test@example.com');
  });

  await t.test('rejects invalid email addresses', () => {
    const result = registration_schema.safeParse({
      first_name: 'Test',
      last_name: 'User',
      email: 'invalid-email',
      password: 'StrongPassword@2026',
    });

    assert.equal(result.success, false);
  });

  await t.test('rejects passwords shorter than 12 characters', () => {
    const result = registration_schema.safeParse({
      first_name: 'Test',
      last_name: 'User',
      email: 'test@example.com',
      password: 'short',
    });

    assert.equal(result.success, false);
  });

  await t.test('rejects unexpected registration fields', () => {
    const result = registration_schema.safeParse({
      first_name: 'Test',
      last_name: 'User',
      email: 'test@example.com',
      password: 'StrongPassword@2026',
      role: 'admin',
    });

    assert.equal(result.success, false);
  });

  await t.test('rejects empty first names', () => {
    const result = registration_schema.safeParse({
      first_name: '',
      last_name: 'User',
      email: 'test@example.com',
      password: 'StrongPassword@2026',
    });

    assert.equal(result.success, false);
  });

  await t.test('accepts valid login data', () => {
    const result = login_schema.safeParse({
      email: 'TEST@EXAMPLE.COM',
      password: 'StrongPassword@2026',
    });

    assert.equal(result.success, true);
    assert.equal(result.data.email, 'test@example.com');
  });

  await t.test('rejects unexpected login fields', () => {
    const result = login_schema.safeParse({
      email: 'test@example.com',
      password: 'StrongPassword@2026',
      is_admin: true,
    });

    assert.equal(result.success, false);
  });
});
