// End-to-end tests: start the built server against the "woodly_test" database, which is wiped on every run.
//   createdb woodly_test && pnpm test
import assert from 'node:assert/strict';
import { type ChildProcess, spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { JwtService } from '@nestjs/jwt';
import { Client } from 'pg';
import type { AuthUser } from '../src/auth/auth.decorators.ts';
import type { LoginResponseDto } from '../src/auth/auth.dto.ts';
import type { BlogPostResponseDto, CommentResponseDto } from '../src/blog/blog.dto.ts';
import type { CartItemDto, CartItemResponseDto } from '../src/cart/cart.dto.ts';
import type { CategoryResponseDto } from '../src/categories/categories.dto.ts';
import type { ErrorDto } from '../src/common/responses.dto.ts';
import type { OrderDetailsDto, OrderPlacedDto } from '../src/orders/orders.dto.ts';
import type { Product } from '../src/products/product.entity.ts';
import type { ProductResponseDto } from '../src/products/products.dto.ts';
import type { ReviewResponseDto } from '../src/reviews/reviews.dto.ts';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Route = [method: Method, url: string];
type Fields = Record<string, unknown>;
interface Options {
  headers?: Record<string, string>;
  body?: FormData | Fields | string;
  token?: string;
}
interface Account extends AuthUser {
  token: string;
}

const root = join(import.meta.dirname, '..');
const envFile = join(root, '.env');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}
Object.assign(process.env, {
  DATABASE_NAME: 'woodly_test',
  PORT: '5055',
  JWT_SECRET: 'test-secret',
  TRUST_PROXY_HOPS: '1',
});

const jwt = new JwtService({ secret: 'test-secret' });
const base = 'http://localhost:5055';
const uploadsDir = join(root, 'uploads');
const uploadsBefore = new Set(readdirSync(uploadsDir));
const newUploads = () => readdirSync(uploadsDir).filter((file) => !uploadsBefore.has(file));
const sql = new Client({
  host: 'localhost',
  database: 'woodly_test',
  user: process.env.POSTGRES_USERNAME,
  password: process.env.POSTGRES_PASSWORD,
});
let server: ChildProcess | undefined;
let admin: Account;
let alice: Account;
let bob: Account;

/** T is the body that the test expects; the assertions check it. */
const call = async <T = unknown>(
  method: Method,
  url: string,
  { body, token, headers }: Options = {},
) => {
  const isForm = body instanceof FormData;
  const response = await fetch(`${base}/api${url}`, {
    method,
    headers: {
      ...headers,
      ...(body && !isForm && { 'content-type': 'application/json' }),
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: isForm || typeof body === 'string' ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(5000), // a request that hangs is a failure
  });
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return { status: response.status, body: (await response.json()) as T };
};
const expectStatus = async <T = unknown>(
  status: number,
  method: Method,
  url: string,
  options?: Options,
): Promise<T> => {
  const response = await call<T>(method, url, options);
  assert.equal(response.status, status, `${method} ${url} -> ${JSON.stringify(response.body)}`);
  return response.body;
};

const person = (name: string, extra?: Fields): Fields => ({
  firstName: name,
  lastName: 'Test',
  email: `${name}@example.com`,
  phone: name,
  password: 'password1',
  ...extra,
});
const signUp = async (name: string): Promise<Account> => {
  await expectStatus(201, 'POST', '/auth/register', { body: person(name) });
  const { token } = await expectStatus<LoginResponseDto>(200, 'POST', '/auth/login', {
    body: person(name),
  });
  return { token, userId: jwt.decode<AuthUser>(token).userId };
};
const image = (type = 'image/png', content = 'x') => new Blob([content], { type });
const categoryForm = (categoryName: string, file: Blob | null = image()) => {
  const form = new FormData();
  form.append('categoryName', categoryName);
  if (file) {
    form.append('categoryImage', file, 'a.png');
  }
  return form;
};
type ProductFields = Partial<
  Record<'productName' | 'description' | 'price' | 'stock' | 'category', string | string[]>
>;
const productForm = (fields: ProductFields, files = [image()]) => {
  const form = new FormData();
  const values = { description: 'd', price: '10.00', stock: '5', category: 'Chairs', ...fields };
  for (const [key, value] of Object.entries(values)) {
    for (const item of [value].flat()) {
      form.append(key, item);
    }
  }
  for (const file of files) {
    form.append('images', file, 'photo.html');
  }
  return form;
};
const newProduct = async (productName: string, fields?: ProductFields, files?: Blob[]) => {
  const body = productForm({ productName, ...fields }, files);
  const { data } = await expectStatus<ProductResponseDto>(201, 'POST', '/product/create', {
    token: admin.token,
    body,
  });
  return data;
};
const stockOf = async (id: number) =>
  (await expectStatus<Product>(200, 'GET', `/product/getOne/${id}`)).stock;

before(async () => {
  await sql.connect();
  await sql.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
  await sql.query(readFileSync(join(root, 'woodly.sql'), 'utf8'));

  const child = spawn(process.execPath, ['dist/main.js'], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  server = child;
  await new Promise<void>((resolve, reject) => {
    child.stdout.on('data', (data) => {
      if (String(data).includes('running')) {
        resolve();
      }
    });
    child.once('exit', (code) => {
      reject(new Error(`server exited with ${code}`));
    });
  });

  admin = await signUp('admin');
  await sql.query(`UPDATE "user" SET "userType" = 'admin' WHERE email = 'admin@example.com'`);
  alice = await signUp('alice');
  bob = await signUp('bob');
  for (const name of ['Chairs', 'Tables']) {
    await expectStatus(201, 'POST', '/category/addCategories', {
      token: admin.token,
      body: categoryForm(name),
    });
  }
});

after(async () => {
  server?.kill();
  await sql.end();
  for (const file of newUploads()) {
    unlinkSync(join(uploadsDir, file));
  }
});

test('registration rejects bad input without stopping the server', async () => {
  const bad = {
    'password as number': { password: 12345678 },
    'short password': { password: 'short' },
    'password over 72 bytes': { password: 'x'.repeat(73) },
    'invalid email': { email: 'nope' },
    'long name': { firstName: 'x'.repeat(300) },
    'null character': { firstName: 'a\u0000' },
    'missing phone': { phone: undefined },
  };
  for (const extra of Object.values(bad)) {
    await expectStatus(400, 'POST', '/auth/register', { body: person('bad', extra) });
  }
  const duplicate = await expectStatus<ErrorDto>(409, 'POST', '/auth/register', {
    body: person('new', { email: 'ALICE@example.com' }),
  });
  assert.equal(duplicate.message, 'email already exists.');
  await expectStatus(409, 'POST', '/auth/register', { body: person('new', { phone: 'alice' }) });
});

test('registration cannot choose the user type or id', async () => {
  await expectStatus(201, 'POST', '/auth/register', {
    body: person('mallory', { userType: 'admin', userId: 1 }),
  });
  const {
    rows: [row],
  } = await sql.query<{ userId: number; userType: string }>(
    `SELECT * FROM "user" WHERE email = 'mallory@example.com'`,
  );
  assert.ok(row);
  assert.equal(row.userType, 'user');
  assert.notEqual(row.userId, 1);
});

test('only admins can log in as admin or create admins', async () => {
  await expectStatus(400, 'POST', '/admin/login', { body: person('alice') });
  const { token } = await expectStatus<LoginResponseDto>(200, 'POST', '/admin/login', {
    body: person('admin'),
  });
  await expectStatus(401, 'POST', '/admin/register', { body: person('admin2') });
  await expectStatus(403, 'POST', '/admin/register', {
    token: alice.token,
    body: person('admin2'),
  });
  await expectStatus(201, 'POST', '/admin/register', { token, body: person('admin2') });
  await expectStatus(200, 'POST', '/admin/login', { body: person('admin2') });
});

test('protected routes need the right login', async () => {
  const adminOnly: Route[] = [
    ['POST', '/category/addCategories'],
    ['PUT', '/category/update/1'],
    ['DELETE', '/category/delete/1'],
    ['POST', '/product/create'],
    ['PUT', '/product/update/1'],
    ['DELETE', '/product/delete/1'],
    ['POST', '/blog/create'],
    ['DELETE', '/blog/delete/1'],
    ['POST', '/index/tag'],
    ['POST', '/index/blog'],
    ['GET', '/cart/getAll'],
    ['GET', '/checkout/getAll'],
    ['DELETE', '/checkout/delete/1'],
  ];
  const loggedIn: Route[] = [
    ['POST', '/cart/create'],
    ['GET', '/cart/getUserCart'],
    ['GET', '/cart/getOne/1'],
    ['PUT', '/cart/update/1'],
    ['DELETE', '/cart/delete/1'],
    ['POST', '/checkout'],
    ['POST', '/review/create'],
    ['DELETE', '/review/delete/1'],
    ['POST', '/comment/create'],
    ['DELETE', '/comment/delete/1'],
  ];
  const expired = jwt.sign({ userId: alice.userId }, { expiresIn: -1 });
  const forged = jwt.sign({ userId: admin.userId }, { secret: 'secret_key' });

  for (const route of [...adminOnly, ...loggedIn]) {
    await expectStatus(401, ...route);
    await expectStatus(401, ...route, { token: expired });
    await expectStatus(401, ...route, { token: forged });
  }
  for (const route of adminOnly) {
    await expectStatus(403, ...route, { token: alice.token });
  }
});

test('categories: unique names, partial update, protected while in use', async () => {
  const { token } = admin;
  await expectStatus(409, 'POST', '/category/addCategories', {
    token,
    body: categoryForm('CHAIRS'),
  });
  await expectStatus(400, 'POST', '/category/addCategories', {
    token,
    body: categoryForm('NoImage', null),
  });
  const { data: lamps } = await expectStatus<CategoryResponseDto>(
    201,
    'POST',
    '/category/addCategories',
    {
      token,
      body: categoryForm('Lamps'),
    },
  );
  const url = `/category/update/${lamps.categoryId}`;
  await expectStatus(409, 'PUT', url, { token, body: categoryForm('Tables') });
  const { data } = await expectStatus<CategoryResponseDto>(200, 'PUT', url, {
    token,
    body: categoryForm('Lights', null),
  });
  assert.deepEqual([data.categoryName, data.categoryImage], ['Lights', lamps.categoryImage]);

  const product = await newProduct('Bulb', { category: 'lights' });
  await expectStatus(409, 'DELETE', `/category/delete/${lamps.categoryId}`, { token });
  await expectStatus(200, 'DELETE', `/product/delete/${product.productId}`, { token });
  await expectStatus(200, 'DELETE', `/category/delete/${lamps.categoryId}`, { token });
  await expectStatus(404, 'DELETE', `/category/delete/${lamps.categoryId}`, { token });
});

test('products: invalid input is rejected and leaves no files', async () => {
  const { token } = admin;
  await newProduct('Oak');
  const filesBefore = newUploads().length;
  const create = (status: number, fields: ProductFields, files?: Blob[]) =>
    expectStatus(status, 'POST', '/product/create', {
      token,
      body: productForm({ productName: 'Bad', ...fields }, files),
    });
  await create(409, { productName: 'OAK' });
  await create(400, { category: 'Nope' });
  await create(400, { category: ['Chairs', 'Nope'] });
  for (const price of ['-5', 'abc', 'NaN', '99999999999']) await create(400, { price });
  await create(400, { productName: '  ' });
  for (const stock of ['-1', '1.5', 'abc']) await create(400, { stock });
  await create(400, { productName: 'a\u0000b' });
  await create(400, {}, []);
  await create(400, {}, [image('text/html', '<script>')]);
  await create(
    400,
    {},
    Array.from({ length: 11 }, () => image()),
  );
  await new Promise((resolve) => setTimeout(resolve, 200));
  assert.equal(newUploads().length, filesBefore);
});

test('products: every image is kept and gets a safe name', async () => {
  const product = await newProduct(
    'Gallery',
    {},
    Array.from({ length: 10 }, (_, i) => image('image/png', `img${i}`)),
  );
  const urls = product.Images.map(({ imageUrl }) => imageUrl);
  assert.equal(new Set(urls).size, 10);
  for (const [i, url] of urls.entries()) {
    const response = await fetch(`${base}/uploads/${url}`);
    assert.equal(await response.text(), `img${i}`);
    assert.equal(response.headers.get('content-type'), 'image/png');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  }
});

test('products: update keeps the name, images are optional, category and images are replaced', async () => {
  const { token } = admin;
  const before = await newProduct('Desk', {}, [image(), image()]);
  const url = `/product/update/${before.productId}`;

  let { data: product } = await expectStatus<ProductResponseDto>(200, 'PUT', url, {
    token,
    body: productForm({ productName: 'Desk', price: '12.50', category: 'Tables' }, []),
  });
  assert.deepEqual(
    [product.price, product.Categories.map((c) => c.categoryName)],
    ['12.50', ['Tables']],
  );
  assert.deepEqual(product.Images, before.Images);

  ({ data: product } = await expectStatus<ProductResponseDto>(200, 'PUT', url, {
    token,
    body: productForm({ productName: 'Desk', category: ['Chairs', 'Tables'] }),
  }));
  assert.equal(product.Images.length, 1);
  assert.equal(product.Categories.length, 2);
  // the two replaced images are gone, the new one is there
  const files = readdirSync(uploadsDir);
  assert.deepEqual(
    [...before.Images, ...product.Images].map(({ imageUrl }) => files.includes(imageUrl)),
    [false, false, true],
  );

  await expectStatus(409, 'PUT', url, { token, body: productForm({ productName: 'Oak' }) });
  await expectStatus(404, 'PUT', '/product/update/999999', {
    token,
    body: productForm({ productName: 'None' }),
  });
});

test('deleted products and categories take their images with them', async () => {
  const { token } = admin;
  const filesBefore = newUploads().length;
  const { data } = await expectStatus<CategoryResponseDto>(201, 'POST', '/category/addCategories', {
    token,
    body: categoryForm('Temporary'),
  });
  const product = await newProduct('Temporary', { category: 'Temporary' }, [image(), image()]);
  assert.equal(newUploads().length, filesBefore + 3);

  // refused while in use: the image must survive
  await expectStatus(409, 'DELETE', `/category/delete/${data.categoryId}`, { token });
  assert.equal(newUploads().length, filesBefore + 3);

  await expectStatus(200, 'PUT', `/category/update/${data.categoryId}`, {
    token,
    body: categoryForm('Temporary'),
  });
  assert.equal(newUploads().length, filesBefore + 3);
  await expectStatus(200, 'DELETE', `/product/delete/${product.productId}`, { token });
  await expectStatus(200, 'DELETE', `/category/delete/${data.categoryId}`, { token });
  assert.equal(newUploads().length, filesBefore);
});

test('cart: works with a login token, merges duplicates and respects stock', async () => {
  const { productId } = await newProduct('CartItem');
  const { token } = alice;
  const add = (status: number, body: Fields) =>
    expectStatus<CartItemResponseDto>(status, 'POST', '/cart/create', { token, body });

  const { data } = await add(201, { productId, quantity: 2 });
  assert.equal((await add(201, { productId, quantity: 1 })).data.cartItemId, data.cartItemId);
  await add(400, { productId, quantity: 3 }); // 6 in total, 5 in stock
  for (const quantity of [0, -1, 1.5, 101, 'abc']) await add(400, { productId, quantity });
  await add(404, { productId: 999999, quantity: 1 });
  await add(400, { productId: 'abc', quantity: 1 });

  const url = `/cart/update/${data.cartItemId}`;
  assert.equal(
    (await expectStatus<CartItemResponseDto>(200, 'PUT', url, { token, body: { quantity: 5 } }))
      .data.quantity,
    5,
  );
  await expectStatus(400, 'PUT', url, { token, body: { quantity: 6 } });

  const cart = await expectStatus<CartItemDto[]>(200, 'GET', '/cart/getUserCart', { token });
  assert.deepEqual(
    cart.map((item) => [item.productName, item.quantity, item.price, item.Images.length]),
    [['CartItem', 5, '10.00', 1]],
  );

  await expectStatus(404, 'PUT', url, { token: bob.token, body: { quantity: 1 } });
  await expectStatus(404, 'DELETE', `/cart/delete/${data.cartItemId}`, { token: bob.token });
  await expectStatus(403, 'GET', `/cart/getOne/${alice.userId}`, { token: bob.token });
  await expectStatus(200, 'GET', `/cart/getOne/${alice.userId}`, { token });
  await expectStatus(200, 'GET', `/cart/getOne/${alice.userId}`, { token: admin.token });
  await expectStatus(200, 'DELETE', `/cart/delete/${data.cartItemId}`, { token });
});

test('cart: simultaneous adds of one product stay in one row', async () => {
  const { productId } = await newProduct('Parallel');
  const body = { productId, quantity: 1 };
  const results = await Promise.all(
    Array.from({ length: 8 }, () => call('POST', '/cart/create', { token: alice.token, body })),
  );
  assert.equal(results.filter(({ status }) => status === 201).length, 5); // the stock
  const cart = await expectStatus<CartItemDto[]>(200, 'GET', '/cart/getUserCart', {
    token: alice.token,
  });
  assert.deepEqual(
    cart.map((item) => item.quantity),
    [5],
  );
  await expectStatus(200, 'DELETE', `/cart/delete/${cart[0]?.cartItemId}`, { token: alice.token });
});

test('checkout: one cart gives one order and reduces stock', async () => {
  const { productId } = await newProduct('Sale', { price: '19.99', stock: '50' });
  for (let round = 1; round <= 10; round++) {
    await expectStatus(201, 'POST', '/cart/create', {
      token: alice.token,
      body: { productId, quantity: 3 },
    });
    const results = await Promise.all(
      Array.from({ length: 8 }, () =>
        call('POST', '/checkout', { token: alice.token, body: { userId: bob.userId } }),
      ),
    );
    assert.deepEqual(
      results.map(({ status }) => status).sort((a, b) => a - b),
      [201, ...Array<number>(7).fill(400)],
    );
    assert.equal(await stockOf(productId), 50 - 3 * round);
  }
  const orders = await expectStatus<OrderDetailsDto[]>(200, 'GET', '/checkout/getAll', {
    token: admin.token,
  });
  assert.equal(orders.length, 10);
  for (const order of orders) {
    assert.equal(order.userId, alice.userId); // the body's userId is ignored
    assert.equal(order.total, '59.97');
    assert.deepEqual(
      order.OrderItems.map((item) => [item.quantity, item.price]),
      [[3, '19.99']],
    );
  }
});

test('checkout: buyers cannot oversell, and a failure changes nothing', async () => {
  const first = await newProduct('Last A', { stock: '1' });
  const second = await newProduct('Last B', { stock: '1' });
  // Opposite order, to provoke a deadlock if the rows were locked in cart order
  const carts: [Account, Product[]][] = [
    [alice, [first, second]],
    [bob, [second, first]],
  ];
  for (const [{ token }, products] of carts) {
    for (const { productId } of products) {
      await expectStatus(201, 'POST', '/cart/create', { token, body: { productId, quantity: 1 } });
    }
  }
  const count = async () =>
    (await expectStatus<OrderDetailsDto[]>(200, 'GET', '/checkout/getAll', { token: admin.token }))
      .length;
  const ordersBefore = await count();
  const results = await Promise.all(
    [alice, bob].map(({ token }) => call<OrderPlacedDto>('POST', '/checkout', { token })),
  );
  assert.deepEqual(
    results.map(({ status }) => status).sort((a, b) => a - b),
    [201, 400],
  );
  assert.equal(await count(), ordersBefore + 1);
  assert.deepEqual([await stockOf(first.productId), await stockOf(second.productId)], [0, 0]);

  const loser = results[0]?.status === 400 ? alice : bob;
  const cart = await expectStatus<CartItemDto[]>(200, 'GET', '/cart/getUserCart', {
    token: loser.token,
  });
  assert.equal(cart.length, 2);
  const orderId = results.find(({ status }) => status === 201)?.body.data.orderId;
  await expectStatus(200, 'DELETE', `/checkout/delete/${orderId}`, { token: admin.token });
  await expectStatus(404, 'DELETE', `/checkout/delete/${orderId}`, { token: admin.token });
});

test('reviews: one per user, as yourself, with a valid rating', async () => {
  const { productId } = await newProduct('Reviewed');
  const add = (status: number, body?: Fields, { token } = alice) =>
    expectStatus<ReviewResponseDto>(status, 'POST', '/review/create', {
      token,
      body: { productId, rating: 5, comment: 'good', ...body },
    });
  for (const rating of [0, 6, 2.5, 'abc']) await add(400, { rating });
  await add(400, { productId: 999999 });
  const { data } = await add(201, { userId: bob.userId });
  assert.deepEqual([data.userId, data.productId, data.rating], [alice.userId, productId, 5]);
  await add(409);
  assert.equal(
    (await expectStatus<unknown[]>(200, 'GET', `/review/getSome/${productId}`)).length,
    1,
  );

  await expectStatus(403, 'DELETE', `/review/delete/${data.reviewId}`, { token: bob.token });
  await expectStatus(200, 'DELETE', `/review/delete/${data.reviewId}`, { token: alice.token });
  const other = await add(201, {}, bob);
  await expectStatus(200, 'DELETE', `/review/delete/${other.data.reviewId}`, {
    token: admin.token,
  });
});

test('blog posts and comments', async () => {
  const { token } = admin;
  const tag = (status: number, tagName?: string) =>
    expectStatus(status, 'POST', '/index/tag', { token, body: { tagName } });
  await tag(201, 'wood');
  await tag(201, 'home');
  await tag(409, 'WOOD');
  await tag(400);
  await expectStatus(201, 'POST', '/index/blog', { token, body: { categoryName: 'News' } });

  const add = (status: number, body?: Fields) =>
    expectStatus<BlogPostResponseDto>(status, 'POST', '/blog/create', {
      token,
      body: { title: 'Hello', content: 'c', category: ['news'], tag: ['Wood', 'home'], ...body },
    });
  const { data: post } = await add(201, { userId: alice.userId });
  assert.equal(post.userId, admin.userId);
  assert.deepEqual([post.Categories[0]?.categoryName, post.Tags.length], ['News', 2]);
  await add(201, { title: 'Single names', category: 'News', tag: 'wood' });
  await add(409);
  for (const body of [
    { title: 'a\u0000' },
    { title: 'x', tag: ['nope'] },
    { title: 'x', category: [] },
  ])
    await add(400, body);

  const comment = (status: number, body?: Fields) =>
    expectStatus<CommentResponseDto>(status, 'POST', '/comment/create', {
      token: alice.token,
      body: { content: 'nice', blogPostId: post.blogPostId, ...body },
    });
  for (const blogPostId of ['abc', 999999, 99999999999]) await comment(400, { blogPostId });
  const { data } = await comment(201, { userId: bob.userId });
  assert.deepEqual([data.userId, data.postAuthorId], [alice.userId, admin.userId]);
  await expectStatus(403, 'DELETE', `/comment/delete/${data.commentId}`, { token: bob.token });
  await expectStatus(200, 'DELETE', `/comment/delete/${data.commentId}`, { token: alice.token });

  await comment(201);
  await expectStatus(200, 'GET', `/blog/getOne/${post.blogPostId}`);
  await expectStatus(200, 'DELETE', `/blog/delete/${post.blogPostId}`, { token });
  assert.deepEqual(await expectStatus(200, 'GET', '/comment/getAll'), []);
});

test('errors are JSON and reveal no internals', async () => {
  for (const type of ['product', 'category', 'blog']) {
    for (const id of ['abc', 'undefined', '99999999999', '999999']) {
      await expectStatus(404, 'GET', `/${type}/getOne/${id}`);
    }
  }
  const invalid = await expectStatus<ErrorDto>(400, 'POST', '/auth/login', { body: '{bad' });
  assert.deepEqual(Object.keys(invalid), ['error', 'message']);
  await expectStatus(404, 'GET', '/nope');
  const missingFile = await fetch(`${base}/uploads/nope.png`);
  assert.equal(missingFile.status, 404);
  assert.deepEqual(await missingFile.json(), { error: true, message: 'Not found.' });
});

test('a deleted user cannot keep using their token', async () => {
  const carol = await signUp('carol');
  const { productId } = await newProduct('Orphan');
  await sql.query('DELETE FROM "user" WHERE "userId" = $1', [carol.userId]);
  await expectStatus(401, 'POST', '/cart/create', {
    token: carol.token,
    body: { productId, quantity: 1 },
  });
});

// Last, because it uses up this address's failed logins
test('repeated failed logins are blocked', async () => {
  const statuses: number[] = [];
  for (let i = 0; i < 12; i++) {
    statuses.push(
      (
        await call('POST', '/auth/login', {
          body: { email: 'alice@example.com', password: 'wrong' },
        })
      ).status,
    );
  }
  assert.equal(statuses[0], 400);
  assert.equal(statuses.at(-1), 429);
  // another visitor behind the same proxy can still log in
  await expectStatus(200, 'POST', '/auth/login', {
    body: person('bob'),
    headers: { 'x-forwarded-for': '203.0.113.7' },
  });
});

test('the API documentation covers every route and marks the public ones', async () => {
  const response = await fetch(`${base}/api/docs-json`);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const { paths, components } = (await response.json()) as {
    paths: Record<string, Record<string, { security?: object[] }>>;
    components: { schemas: Record<string, { required?: string[] }> };
  };
  assert.equal(Object.values(paths).flatMap((path) => Object.keys(path)).length, 36);
  assert.deepEqual(components.schemas.CreateProductDto?.required?.toSorted(), [
    'category',
    'description',
    'images',
    'price',
    'productName',
    'stock',
  ]);
  assert.deepEqual(paths['/api/product/getAll']?.get?.security, [{}]);
  assert.equal(paths['/api/checkout']?.post?.security, undefined); // the default: a login
});
