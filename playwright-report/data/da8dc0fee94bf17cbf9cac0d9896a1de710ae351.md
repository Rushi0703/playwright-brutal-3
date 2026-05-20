# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: multi-api-chain.spec.ts >> 4-API Chain >> 4-API aggregation chain — all data flows in one function
- Location: tests\specs\multi-api-chain.spec.ts:4:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 201
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('4-API Chain', () => {
  4   |   test('4-API aggregation chain — all data flows in one function', async ({ request }, testInfo) => {
  5   | 
  6   |     // ── Step 1: DummyJSON login ──────────────────────────────────────────────
  7   |     const djLoginResponse = await request.post('https://dummyjson.com/auth/login', {
  8   |       data: { username: 'emilys', password: 'emilyspass' },
  9   |       headers: { 'Content-Type': 'application/json' },
  10  |     });
  11  |     expect(djLoginResponse.status()).toBe(200);
  12  |     const djLoginBody = await djLoginResponse.json();
  13  |     let djToken: string = djLoginBody.accessToken;
  14  |     let djUserId: number = djLoginBody.id;
  15  |     expect(djToken).toBeTruthy();
  16  |     expect(typeof djUserId).toBe('number');
  17  | 
  18  |     await testInfo.attach('step1-dummyjson-login', {
  19  |       body: JSON.stringify({ status: djLoginResponse.status(), djUserId, tokenPresent: !!djToken }, null, 2),
  20  |       contentType: 'application/json',
  21  |     });
  22  | 
  23  |     // ── Step 2: DummyJSON products with Bearer token ─────────────────────────
  24  |     const productsResponse = await request.get('https://dummyjson.com/products?limit=5&skip=0', {
  25  |       headers: { Authorization: `Bearer ${djToken}` },
  26  |     });
  27  |     expect(productsResponse.status()).toBe(200);
  28  |     const productsBody = await productsResponse.json();
  29  |     const products = productsBody.products as Array<{ title: string; price: number }>;
  30  | 
  31  |     // Find product with highest price
  32  |     let highestPriceProduct = products[0];
  33  |     for (const product of products) {
  34  |       if (product.price > highestPriceProduct.price) {
  35  |         highestPriceProduct = product;
  36  |       }
  37  |     }
  38  |     let premiumProductTitle: string = highestPriceProduct.title;
  39  |     let premiumPrice: number = highestPriceProduct.price;
  40  | 
  41  |     await testInfo.attach('step2-products', {
  42  |       body: JSON.stringify(
  43  |         { status: productsResponse.status(), premiumProductTitle, premiumPrice },
  44  |         null,
  45  |         2
  46  |       ),
  47  |       contentType: 'application/json',
  48  |     });
  49  | 
  50  |     // ── Step 3: FakeStore login ──────────────────────────────────────────────
  51  |     const fakeLoginResponse = await request.post('https://fakestoreapi.com/auth/login', {
  52  |       data: { username: 'johnd', password: 'm38rmF$' },
  53  |       headers: { 'Content-Type': 'application/json' },
  54  |     });
> 55  |     expect(fakeLoginResponse.status()).toBe(200);
      |                                        ^ Error: expect(received).toBe(expected) // Object.is equality
  56  |     const fakeLoginBody = await fakeLoginResponse.json();
  57  |     let fakeToken: string = fakeLoginBody.token;
  58  |     expect(fakeToken).toBeTruthy();
  59  |     expect(fakeToken).not.toBe(djToken);
  60  | 
  61  |     await testInfo.attach('step3-fakestore-login', {
  62  |       body: JSON.stringify(
  63  |         { status: fakeLoginResponse.status(), tokenPresent: !!fakeToken, tokensAreDifferent: fakeToken !== djToken },
  64  |         null,
  65  |         2
  66  |       ),
  67  |       contentType: 'application/json',
  68  |     });
  69  | 
  70  |     // ── Step 4: RestCountries Germany ────────────────────────────────────────
  71  |     const countryResponse = await request.get(
  72  |       'https://restcountries.com/v3.1/name/germany?fields=name,capital,population'
  73  |     );
  74  |     expect(countryResponse.status()).toBe(200);
  75  |     const countryBody = await countryResponse.json();
  76  |     let capitalCity: string = countryBody[0].capital[0];
  77  |     let germanyPop: number = countryBody[0].population;
  78  |     expect(capitalCity).toBe('Berlin');
  79  | 
  80  |     await testInfo.attach('step4-germany', {
  81  |       body: JSON.stringify({ status: countryResponse.status(), capitalCity, germanyPop }, null, 2),
  82  |       contentType: 'application/json',
  83  |     });
  84  | 
  85  |     // ── Step 5: JSONPlaceholder audit log post ───────────────────────────────
  86  |     const auditBody = `DJUser:${djUserId}|Premium:${premiumProductTitle}@$${premiumPrice}|Capital:${capitalCity}|Pop:${germanyPop}`;
  87  | 
  88  |     const postResponse = await request.post('https://jsonplaceholder.typicode.com/posts', {
  89  |       data: {
  90  |         title: 'Chain Report',
  91  |         body: auditBody,
  92  |         userId: 1,
  93  |       },
  94  |       headers: { 'Content-Type': 'application/json; charset=UTF-8' },
  95  |     });
  96  | 
  97  |     expect(postResponse.status()).toBe(201);
  98  |     const postBody = await postResponse.json();
  99  |     expect(postBody.id).toBe(101);
  100 | 
  101 |     // Assert returned body contains required substrings
  102 |     const returnedBody: string = postBody.body;
  103 |     expect(returnedBody).toContain('Berlin');
  104 |     expect(returnedBody).toContain(premiumProductTitle);
  105 |     expect(returnedBody).toContain(djUserId.toString());
  106 | 
  107 |     await testInfo.attach('step5-audit-log', {
  108 |       body: JSON.stringify(
  109 |         {
  110 |           status: postResponse.status(),
  111 |           postId: postBody.id,
  112 |           returnedBody,
  113 |           containsBerlin: returnedBody.includes('Berlin'),
  114 |           containsPremiumProduct: returnedBody.includes(premiumProductTitle),
  115 |           containsDjUserId: returnedBody.includes(djUserId.toString()),
  116 |         },
  117 |         null,
  118 |         2
  119 |       ),
  120 |       contentType: 'application/json',
  121 |     });
  122 |   });
  123 | });
  124 | 
```