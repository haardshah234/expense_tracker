import test from 'node:test';
import assert from 'node:assert/strict';

import app from '../../src/app.js';

test('login rate limiter', async (t) => {
  const server = app.listen(0);

  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  });

  const address = server.address();
  const login_url = `http://127.0.0.1:${address.port}/api/v1/auth/login`;

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const response = await fetch(login_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });

    assert.equal(
      response.status,
      400,
      `Login attempt ${attempt} should reach validation.`,
    );
  }

  const sixth_response = await fetch(login_url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });

  assert.equal(sixth_response.status, 429);

  const response_body = await sixth_response.json();

  assert.equal(response_body.success, false);
  assert.equal(
    response_body.message,
    'Too many login attempts. Please try again later.',
  );
});
