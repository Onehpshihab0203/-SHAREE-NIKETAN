const test = require('node:test');
const assert = require('node:assert/strict');

const login = require('../api/admin/login');
const session = require('../api/admin/session');
const products = require('../api/admin/products');
const upload = require('../api/admin/upload');

process.env.ADMIN_PASSWORD = 'a-test-password-that-is-not-stored';
process.env.SESSION_SECRET = 'test-session-secret-with-at-least-32-characters';
process.env.GITHUB_TOKEN = 'test-token';
process.env.GITHUB_OWNER = 'test-owner';
process.env.GITHUB_REPO = 'test-repo';
process.env.GITHUB_BRANCH = 'test-branch';
process.env.NODE_ENV = 'test';

class MockResponse {
  constructor() {
    this.headers = {};
    this.statusCode = 200;
    this.body = undefined;
  }

  setHeader(name, value) {
    this.headers[name.toLowerCase()] = value;
  }

  end(body) {
    this.body = body ? JSON.parse(body) : undefined;
  }
}

function request(method, body, headers = {}) {
  return {
    method,
    body,
    headers: {
      origin: 'http://localhost:3000',
      host: 'localhost:3000',
      ...headers,
    },
  };
}

async function loginCookie(ip = '192.0.2.1') {
  const res = new MockResponse();
  await login(request('POST', { email: 'admin@gmail.com', password: process.env.ADMIN_PASSWORD }, {
    'x-forwarded-for': ip,
  }), res);
  assert.equal(res.statusCode, 200);
  return res.headers['set-cookie'];
}

test('admin login issues an HttpOnly signed session accepted by the session endpoint', async () => {
  const setCookie = await loginCookie('192.0.2.10');
  assert.match(setCookie, /^sn_admin=/);
  assert.match(setCookie, /Path=\/api\/admin; HttpOnly; SameSite=Strict/);

  const res = new MockResponse();
  await session(request('GET', undefined, { cookie: setCookie.split(';')[0] }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.email, 'admin@gmail.com');
});

test('admin login rejects an incorrect password', async () => {
  const res = new MockResponse();
  await login(request('POST', { email: 'admin@gmail.com', password: 'wrong-password' }, {
    'x-forwarded-for': '192.0.2.20',
  }), res);
  assert.equal(res.statusCode, 401);
});

test('admin login rejects cross-origin requests', async () => {
  const res = new MockResponse();
  await login(request('POST', { email: 'admin@gmail.com', password: process.env.ADMIN_PASSWORD }, {
    origin: 'https://attacker.example',
    'x-forwarded-for': '192.0.2.21',
  }), res);
  assert.equal(res.statusCode, 403);
});

test('product API rejects unauthenticated access without calling GitHub', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => { throw new Error('GitHub must not be called'); };
  try {
    const res = new MockResponse();
    await products(request('GET'), res);
    assert.equal(res.statusCode, 401);
  } finally {
    global.fetch = originalFetch;
  }
});

test('product API does not publish invalid prices', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => { throw new Error('GitHub must not be called'); };
  try {
    const cookie = (await loginCookie('192.0.2.31')).split(';')[0];
    const res = new MockResponse();
    await products(request('PUT', {
      products: [{ id: 'item-1', name: 'Test item', category: 'saree', price: -1, stock: 2 }],
    }, { cookie }), res);
    assert.equal(res.statusCode, 400);
  } finally {
    global.fetch = originalFetch;
  }
});

test('product API commits validated data to the configured GitHub branch', async () => {
  const originalFetch = global.fetch;
  const calls = [];
  global.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    if (options.method === 'GET') return new Response(JSON.stringify({ sha: 'current-sha' }), { status: 200 });
    return new Response(JSON.stringify({ content: { sha: 'new-sha' } }), { status: 200 });
  };
  try {
    const cookie = (await loginCookie('192.0.2.30')).split(';')[0];
    const res = new MockResponse();
    await products(request('PUT', {
      settings: {},
      offer: {},
      products: [{ id: 'item-1', name: 'Test item', category: 'saree', price: 250, oldPrice: 300, stock: 2 }],
    }, { cookie }), res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.saved, true);
    assert.equal(calls.length, 2);
    assert.match(calls[0].url, /ref=test-branch$/);
    assert.equal(calls[1].options.method, 'PUT');
    assert.equal(JSON.parse(calls[1].options.body).sha, 'current-sha');
  } finally {
    global.fetch = originalFetch;
  }
});

test('image API rejects unsupported uploads before contacting GitHub', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => { throw new Error('GitHub must not be called'); };
  try {
    const cookie = (await loginCookie('192.0.2.40')).split(';')[0];
    const res = new MockResponse();
    await upload(request('POST', { contentType: 'text/html', imageData: 'PGgxPk5vPC9oMT4=' }, { cookie }), res);
    assert.equal(res.statusCode, 400);
  } finally {
    global.fetch = originalFetch;
  }
});

test('image API commits a valid image under a generated products path', async () => {
  const originalFetch = global.fetch;
  const calls = [];
  global.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    if (options.method === 'GET') return new Response('{"message":"Not Found"}', { status: 404 });
    return new Response('{"content":{"sha":"uploaded"}}', { status: 201 });
  };
  try {
    const cookie = (await loginCookie('192.0.2.50')).split(';')[0];
    const bytes = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
    const res = new MockResponse();
    await upload(request('POST', {
      contentType: 'image/jpeg',
      imageData: bytes.toString('base64'),
    }, { cookie }), res);
    assert.equal(res.statusCode, 201);
    assert.match(res.body.path, /^images\/products\/.+\.jpg$/);
    assert.equal(calls.length, 2);
    assert.equal(Buffer.from(JSON.parse(calls[1].options.body).content, 'base64').toString('hex'), bytes.toString('hex'));
  } finally {
    global.fetch = originalFetch;
  }
});
