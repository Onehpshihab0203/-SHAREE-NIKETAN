// Offline checks that do not need a database: auth, protection, validation.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.ADMIN_EMAIL = 'owner@example.com';
process.env.ADMIN_PASSWORD = 'correct horse battery';
import assert from 'node:assert/strict';
import http from 'node:http';
const { default: app } = await import('../src/app.js');
const srv = http.createServer(app).listen(0);
const base = `http://127.0.0.1:${srv.address().port}`;
const j = async (m, p, body, tok) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: body ? JSON.stringify(body) : undefined }); return [r.status, await r.json().catch(() => ({}))]; };
let n = 0; const ok = (name) => console.log('ok', ++n, name);

assert.equal((await j('GET', '/api/health'))[0], 200); ok('health');
assert.equal((await j('POST', '/api/auth/login', { email: 'owner@example.com', password: 'nope' }))[0], 401); ok('wrong password rejected');
assert.equal((await j('POST', '/api/auth/login', { email: 'x@y.z', password: 'correct horse battery' }))[0], 401); ok('wrong email rejected');
const [s, b] = await j('POST', '/api/auth/login', { email: 'Owner@Example.com', password: 'correct horse battery' });
assert.equal(s, 200); assert.ok(b.token); ok('login works, returns token');
assert.equal((await j('GET', '/api/auth/me', null, b.token))[0], 200); ok('token accepted');
assert.equal((await j('GET', '/api/auth/me', null, 'bad'))[0], 401); ok('bad token rejected');
assert.equal((await j('GET', '/api/products'))[0], 503); ok('data routes answer 503 (not hang) when DB is missing');
srv.close(); console.log('\nAll', n, 'offline checks passed');
process.exit(0);
