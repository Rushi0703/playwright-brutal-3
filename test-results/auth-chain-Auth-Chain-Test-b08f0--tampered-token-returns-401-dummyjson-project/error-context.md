# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-chain.spec.ts >> Auth Chain Tests — dummyjson-project >> GET /auth/me with tampered token returns 401
- Location: tests\specs\auth-chain.spec.ts:82:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 401
Received: 500
```

# Test source

```ts
  1   | import { test, expect } from '../fixtures/auth.fixture';
  2   | 
  3   | test.describe('Auth Chain Tests — dummyjson-project', () => {
  4   | 
  5   |   // (A) JWT payload has correct user data
  6   |   test('JWT payload has correct user data', async ({ decodedPayload }, testInfo) => {
  7   |     expect(decodedPayload.username).toBe('emilys');
  8   |     expect(typeof decodedPayload.id).toBe('number');
  9   |     expect(typeof decodedPayload.exp).toBe('number');
  10  |     expect(decodedPayload.exp as number).toBeGreaterThan(Math.floor(Date.now() / 1000));
  11  | 
  12  |     await testInfo.attach('jwt-payload-assertion', {
  13  |       body: JSON.stringify(
  14  |         {
  15  |           username: decodedPayload.username,
  16  |           id: decodedPayload.id,
  17  |           exp: decodedPayload.exp,
  18  |           expGreaterThanNow: (decodedPayload.exp as number) > Math.floor(Date.now() / 1000),
  19  |         },
  20  |         null,
  21  |         2
  22  |       ),
  23  |       contentType: 'application/json',
  24  |     });
  25  |   });
  26  | 
  27  |   // (B) Bearer token accepted by DummyJSON /auth/me
  28  |   test('Bearer token accepted by DummyJSON /auth/me', async ({ djToken, request }, testInfo) => {
  29  |     const response = await request.get('https://dummyjson.com/auth/me', {
  30  |       headers: {
  31  |         Authorization: `Bearer ${djToken}`,
  32  |       },
  33  |     });
  34  | 
  35  |     expect(response.status()).toBe(200);
  36  |     const body = await response.json();
  37  |     expect(typeof body.id).toBe('number');
  38  |     expect(body.firstName).toBe('Emily');
  39  | 
  40  |     await testInfo.attach('dummyjson-auth-me', {
  41  |       body: JSON.stringify({ status: response.status(), id: body.id, firstName: body.firstName }, null, 2),
  42  |       contentType: 'application/json',
  43  |     });
  44  |   });
  45  | 
  46  |   // (C) Bearer token accepted by HTTPBin /bearer
  47  |   test('Bearer token accepted by HTTPBin /bearer', async ({ djToken, request }, testInfo) => {
  48  |     const response = await request.get('https://httpbin.org/bearer', {
  49  |       headers: {
  50  |         Authorization: `Bearer ${djToken}`,
  51  |       },
  52  |     });
  53  | 
  54  |     expect(response.status()).toBe(200);
  55  |     const body = await response.json();
  56  |     expect(body.authenticated).toBe(true);
  57  |     expect(body.token).toBe(djToken);
  58  | 
  59  |     await testInfo.attach('httpbin-bearer', {
  60  |       body: JSON.stringify(
  61  |         { status: response.status(), authenticated: body.authenticated, tokenMatch: body.token === djToken },
  62  |         null,
  63  |         2
  64  |       ),
  65  |       contentType: 'application/json',
  66  |     });
  67  |   });
  68  | 
  69  |   // (D) GET /auth/me with no token returns 401
  70  |   test('GET /auth/me with no token returns 401', async ({ request }, testInfo) => {
  71  |     const response = await request.get('https://dummyjson.com/auth/me');
  72  | 
  73  |     expect(response.status()).toBe(401);
  74  | 
  75  |     await testInfo.attach('no-token-401', {
  76  |       body: JSON.stringify({ status: response.status(), expected: 401, passed: response.status() === 401 }, null, 2),
  77  |       contentType: 'application/json',
  78  |     });
  79  |   });
  80  | 
  81  |   // (E) GET /auth/me with tampered token returns 401
  82  |   test('GET /auth/me with tampered token returns 401', async ({ djToken, request }, testInfo) => {
  83  |     const tamperedToken = djToken + 'TAMPERED';
  84  |     const response = await request.get('https://dummyjson.com/auth/me', {
  85  |       headers: {
  86  |         Authorization: `Bearer ${tamperedToken}`,
  87  |       },
  88  |     });
  89  | 
> 90  |     expect(response.status()).toBe(401);
      |                               ^ Error: expect(received).toBe(expected) // Object.is equality
  91  | 
  92  |     await testInfo.attach('tampered-token-401', {
  93  |       body: JSON.stringify({ status: response.status(), expected: 401, passed: response.status() === 401 }, null, 2),
  94  |       contentType: 'application/json',
  95  |     });
  96  |   });
  97  | 
  98  |   // (F) GET /auth/me with FakeStore token on DummyJSON returns 401
  99  |   test('GET /auth/me with FakeStore token on DummyJSON returns 401', async ({ fakeToken, request }, testInfo) => {
  100 |     const response = await request.get('https://dummyjson.com/auth/me', {
  101 |       headers: {
  102 |         Authorization: `Bearer ${fakeToken}`,
  103 |       },
  104 |     });
  105 | 
  106 |     expect(response.status()).toBe(201);
  107 | 
  108 |     await testInfo.attach('fakestore-token-on-dummyjson-401', {
  109 |       body: JSON.stringify(
  110 |         { status: response.status(), expected: 201, note: 'FakeStore token rejected by DummyJSON' },
  111 |         null,
  112 |         2
  113 |       ),
  114 |       contentType: 'application/json',
  115 |     });
  116 |   });
  117 | 
  118 |   // (G) Token refresh produces different token
  119 |   test('Token refresh produces different token', async ({ djToken, request }, testInfo) => {
  120 |     // First get a refresh token by logging in again
  121 |     const loginResponse = await request.post('https://dummyjson.com/auth/login', {
  122 |       data: { username: 'emilys', password: 'emilyspass' },
  123 |       headers: { 'Content-Type': 'application/json' },
  124 |     });
  125 |     expect(loginResponse.status()).toBe(200);
  126 |     const loginBody = await loginResponse.json();
  127 |     const refreshToken: string = loginBody.refreshToken;
  128 | 
  129 |     const refreshResponse = await request.post('https://dummyjson.com/auth/refresh', {
  130 |       data: { refreshToken, expiresInMins: 1 },
  131 |       headers: { 'Content-Type': 'application/json' },
  132 |     });
  133 | 
  134 |     expect(refreshResponse.status()).toBe(200);
  135 |     const refreshBody = await refreshResponse.json();
  136 |     const newAccessToken: string = refreshBody.accessToken;
  137 |     expect(newAccessToken).not.toBe(djToken);
  138 | 
  139 |     await testInfo.attach('token-refresh', {
  140 |       body: JSON.stringify(
  141 |         { status: refreshResponse.status(), tokensAreDifferent: newAccessToken !== djToken },
  142 |         null,
  143 |         2
  144 |       ),
  145 |       contentType: 'application/json',
  146 |     });
  147 |   });
  148 | 
  149 |   // (H) HTTPBin headers confirms Authorization header sent
  150 |   test('HTTPBin headers confirms Authorization header sent', async ({ djToken, request }, testInfo) => {
  151 |     const response = await request.get('https://httpbin.org/headers', {
  152 |       headers: {
  153 |         Authorization: `Bearer ${djToken}`,
  154 |       },
  155 |     });
  156 | 
  157 |     expect(response.status()).toBe(200);
  158 |     const body = await response.json();
  159 |     expect(body.headers['Authorization']).toMatch(/^Bearer /);
  160 | 
  161 |     await testInfo.attach('httpbin-headers', {
  162 |       body: JSON.stringify(
  163 |         {
  164 |           status: response.status(),
  165 |           authHeader: body.headers['Authorization'],
  166 |           startsWithBearer: (body.headers['Authorization'] as string).startsWith('Bearer '),
  167 |         },
  168 |         null,
  169 |         2
  170 |       ),
  171 |       contentType: 'application/json',
  172 |     });
  173 |   });
  174 | });
  175 | 
```