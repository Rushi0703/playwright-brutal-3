# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-chain.spec.ts >> Auth Chain Tests — dummyjson-project >> GET /auth/me with FakeStore token on DummyJSON returns 401
- Location: tests\specs\auth-chain.spec.ts:99:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 201
```

# Test source

```ts
  1  | import { test as base, expect } from '@playwright/test';
  2  | 
  3  | type AuthFixtures = {
  4  |   djToken: string;
  5  |   fakeToken: string;
  6  |   decodedPayload: Record<string, unknown>;
  7  | };
  8  | 
  9  | export const test = base.extend<AuthFixtures>({
  10 |   djToken: async ({ request }, use) => {
  11 |     const response = await request.post('https://dummyjson.com/auth/login', {
  12 |       data: {
  13 |         username: 'emilys',
  14 |         password: 'emilyspass',
  15 |       },
  16 |       headers: {
  17 |         'Content-Type': 'application/json',
  18 |       },
  19 |     });
  20 | 
  21 |     expect(response.status()).toBe(200);
  22 |     const body = await response.json();
  23 |     expect(body.accessToken).toBeTruthy();
  24 | 
  25 |     await use(body.accessToken as string);
  26 |   },
  27 | 
  28 |   fakeToken: async ({ request }, use) => {
  29 |     const response = await request.post('https://fakestoreapi.com/auth/login', {
  30 |       data: {
  31 |         username: 'johnd',
  32 |         password: 'm38rmF$',
  33 |       },
  34 |       headers: {
  35 |         'Content-Type': 'application/json',
  36 |       },
  37 |     });
  38 | 
> 39 |     expect(response.status()).toBe(200);
     |                               ^ Error: expect(received).toBe(expected) // Object.is equality
  40 |     const body = await response.json();
  41 |     expect(body.token).toBeTruthy();
  42 | 
  43 |     await use(body.token as string);
  44 |   },
  45 | 
  46 |   decodedPayload: async ({ djToken }, use) => {
  47 |     const segments = djToken.split('.');
  48 |     const base64Segment = segments[1];
  49 |     // Use Buffer.from (Node.js) — NOT atob() which is browser-only
  50 |     const decoded = Buffer.from(base64Segment, 'base64').toString('utf-8');
  51 |     const payload = JSON.parse(decoded) as Record<string, unknown>;
  52 | 
  53 |     await use(payload);
  54 |   },
  55 | });
  56 | 
  57 | export { expect } from '@playwright/test';
  58 | 
```