import { test, expect } from '../fixtures/auth.fixture';

test.describe('Auth Chain Tests — dummyjson-project', () => {

  // (A) JWT payload has correct user data
  test('JWT payload has correct user data', async ({ decodedPayload }, testInfo) => {
    expect(decodedPayload.username).toBe('emilys');
    expect(typeof decodedPayload.id).toBe('number');
    expect(typeof decodedPayload.exp).toBe('number');
    expect(decodedPayload.exp as number).toBeGreaterThan(Math.floor(Date.now() / 1000));

    await testInfo.attach('jwt-payload-assertion', {
      body: JSON.stringify(
        {
          username: decodedPayload.username,
          id: decodedPayload.id,
          exp: decodedPayload.exp,
          expGreaterThanNow: (decodedPayload.exp as number) > Math.floor(Date.now() / 1000),
        },
        null,
        2
      ),
      contentType: 'application/json',
    });
  });

  // (B) Bearer token accepted by DummyJSON /auth/me
  test('Bearer token accepted by DummyJSON /auth/me', async ({ djToken, request }, testInfo) => {
    const response = await request.get('https://dummyjson.com/auth/me', {
      headers: {
        Authorization: `Bearer ${djToken}`,
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(typeof body.id).toBe('number');
    expect(body.firstName).toBe('Emily');

    await testInfo.attach('dummyjson-auth-me', {
      body: JSON.stringify({ status: response.status(), id: body.id, firstName: body.firstName }, null, 2),
      contentType: 'application/json',
    });
  });

  // (C) Bearer token accepted by HTTPBin /bearer
  test('Bearer token accepted by HTTPBin /bearer', async ({ djToken, request }, testInfo) => {
    const response = await request.get('https://httpbin.org/bearer', {
      headers: {
        Authorization: `Bearer ${djToken}`,
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.authenticated).toBe(true);
    expect(body.token).toBe(djToken);

    await testInfo.attach('httpbin-bearer', {
      body: JSON.stringify(
        { status: response.status(), authenticated: body.authenticated, tokenMatch: body.token === djToken },
        null,
        2
      ),
      contentType: 'application/json',
    });
  });

  // (D) GET /auth/me with no token returns 401
  test('GET /auth/me with no token returns 401', async ({ request }, testInfo) => {
    const response = await request.get('https://dummyjson.com/auth/me');

    expect(response.status()).toBe(401);

    await testInfo.attach('no-token-401', {
      body: JSON.stringify({ status: response.status(), expected: 401, passed: response.status() === 401 }, null, 2),
      contentType: 'application/json',
    });
  });

  // (E) GET /auth/me with tampered token returns 401
  test('GET /auth/me with tampered token returns 401', async ({ djToken, request }, testInfo) => {
    const tamperedToken = djToken + 'TAMPERED';
    const response = await request.get('https://dummyjson.com/auth/me', {
      headers: {
        Authorization: `Bearer ${tamperedToken}`,
      },
    });

    expect(response.status()).toBe(401);

    await testInfo.attach('tampered-token-401', {
      body: JSON.stringify({ status: response.status(), expected: 401, passed: response.status() === 401 }, null, 2),
      contentType: 'application/json',
    });
  });

  // (F) GET /auth/me with FakeStore token on DummyJSON returns 401
  test('GET /auth/me with FakeStore token on DummyJSON returns 401', async ({ fakeToken, request }, testInfo) => {
    const response = await request.get('https://dummyjson.com/auth/me', {
      headers: {
        Authorization: `Bearer ${fakeToken}`,
      },
    });

    expect(response.status()).toBe(401);

    await testInfo.attach('fakestore-token-on-dummyjson-401', {
      body: JSON.stringify(
        { status: response.status(), expected: 401, note: 'FakeStore token rejected by DummyJSON' },
        null,
        2
      ),
      contentType: 'application/json',
    });
  });

  // (G) Token refresh produces different token
  test('Token refresh produces different token', async ({ djToken, request }, testInfo) => {
    // First get a refresh token by logging in again
    const loginResponse = await request.post('https://dummyjson.com/auth/login', {
      data: { username: 'emilys', password: 'emilyspass' },
      headers: { 'Content-Type': 'application/json' },
    });
    expect(loginResponse.status()).toBe(200);
    const loginBody = await loginResponse.json();
    const refreshToken: string = loginBody.refreshToken;

    const refreshResponse = await request.post('https://dummyjson.com/auth/refresh', {
      data: { refreshToken, expiresInMins: 1 },
      headers: { 'Content-Type': 'application/json' },
    });

    expect(refreshResponse.status()).toBe(200);
    const refreshBody = await refreshResponse.json();
    const newAccessToken: string = refreshBody.accessToken;
    expect(newAccessToken).not.toBe(djToken);

    await testInfo.attach('token-refresh', {
      body: JSON.stringify(
        { status: refreshResponse.status(), tokensAreDifferent: newAccessToken !== djToken },
        null,
        2
      ),
      contentType: 'application/json',
    });
  });

  // (H) HTTPBin headers confirms Authorization header sent
  test('HTTPBin headers confirms Authorization header sent', async ({ djToken, request }, testInfo) => {
    const response = await request.get('https://httpbin.org/headers', {
      headers: {
        Authorization: `Bearer ${djToken}`,
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.headers['Authorization']).toMatch(/^Bearer /);

    await testInfo.attach('httpbin-headers', {
      body: JSON.stringify(
        {
          status: response.status(),
          authHeader: body.headers['Authorization'],
          startsWithBearer: (body.headers['Authorization'] as string).startsWith('Bearer '),
        },
        null,
        2
      ),
      contentType: 'application/json',
    });
  });
});
