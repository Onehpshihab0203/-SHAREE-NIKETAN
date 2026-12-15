const crypto = require('node:crypto');

const SESSION_COOKIE = 'sn_admin';
const SESSION_SECONDS = 8 * 60 * 60;

function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function send(res, statusCode, body, headers = {}) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  Object.entries(headers).forEach(([name, value]) => res.setHeader(name, value));
  res.statusCode = statusCode;
  res.end(body === undefined ? undefined : JSON.stringify(body));
}

function sendError(res, error) {
  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  const message = statusCode >= 500 && statusCode !== 503
    ? 'সার্ভার অনুরোধটি সম্পন্ন করতে পারেনি। পরে আবার চেষ্টা করুন।'
    : error.message;
  send(res, statusCode, { error: message });
}

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw httpError(503, 'Vercel-এ SESSION_SECRET (কমপক্ষে ৩২ অক্ষর) সেট করা নেই।');
  }
  return secret;
}

function githubConfig() {
  const { GITHUB_TOKEN: token, GITHUB_OWNER: owner, GITHUB_REPO: repo } = process.env;
  if (!token || !owner || !repo) {
    throw httpError(503, 'Vercel-এ GITHUB_TOKEN, GITHUB_OWNER ও GITHUB_REPO সেট করুন।');
  }
  return { token, owner, repo, branch: process.env.GITHUB_BRANCH || 'main' };
}

function adminEmail() {
  return 'admin@gmail.com';
}

function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sign(payload) {
  return crypto.createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
}

function createSession(email) {
  const payload = Buffer.from(JSON.stringify({
    email,
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
  })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function getCookie(req, name) {
  const cookies = String(req.headers.cookie || '').split(';');
  const entry = cookies.map(value => value.trim()).find(value => value.startsWith(`${name}=`));
  if (!entry) return '';
  try {
    return decodeURIComponent(entry.slice(name.length + 1));
  } catch {
    return '';
  }
}

function readSession(req) {
  const token = getCookie(req, SESSION_COOKIE);
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;

  const expected = sign(payload);
  if (!safeEqual(signature, expected)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (session.email !== adminEmail() || !Number.isFinite(session.exp) || session.exp <= Date.now() / 1000) return null;
    return session;
  } catch {
    return null;
  }
}

function cookieHeader(token, req, maxAge = SESSION_SECONDS) {
  const secure = process.env.NODE_ENV === 'production' || req.headers['x-forwarded-proto'] === 'https';
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

function assertSameOrigin(req) {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!origin || !host) throw httpError(403, 'এই অনুরোধটি অনুমোদিত নয়।');
  try {
    if (new URL(origin).host.toLowerCase() !== String(host).split(',')[0].trim().toLowerCase()) {
      throw httpError(403, 'এই অনুরোধটি অনুমোদিত নয়।');
    }
  } catch (error) {
    if (error.statusCode) throw error;
    throw httpError(403, 'এই অনুরোধটি অনুমোদিত নয়।');
  }
}

async function readJson(req, maxBytes = 4 * 1024 * 1024) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    if (Buffer.byteLength(JSON.stringify(req.body)) > maxBytes) throw httpError(413, 'অনুরোধের ফাইল/ডেটা খুব বড়।');
    return req.body;
  }
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body) > maxBytes) throw httpError(413, 'অনুরোধের ফাইল/ডেটা খুব বড়।');
    try {
      return JSON.parse(req.body);
    } catch {
      throw httpError(400, 'অনুরোধের JSON সঠিক নয়।');
    }
  }
  if (Buffer.isBuffer(req.body)) {
    if (req.body.length > maxBytes) throw httpError(413, 'অনুরোধের ফাইল/ডেটা খুব বড়।');
    try {
      return JSON.parse(req.body.toString('utf8'));
    } catch {
      throw httpError(400, 'অনুরোধের JSON সঠিক নয়।');
    }
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw httpError(413, 'অনুরোধের ফাইল/ডেটা খুব বড়।');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  try {
    return JSON.parse(raw);
  } catch {
    throw httpError(400, 'অনুরোধের JSON সঠিক নয়।');
  }
}

async function requireAdmin(req, res) {
  try {
    const session = readSession(req);
    if (!session) {
      send(res, 401, { error: 'অ্যাডমিন হিসেবে লগইন করুন।' });
      return null;
    }
    return session;
  } catch (error) {
    sendError(res, error);
    return null;
  }
}

async function githubRequest(filePath, options = {}) {
  const config = githubConfig();
  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const ref = options.method === 'PUT' ? '' : `?ref=${encodeURIComponent(config.branch)}`;
  const url = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${encodedPath}${ref}`;
  const response = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.method === 'PUT' ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = response.status === 404
      ? 'GitHub-এ প্রয়োজনীয় ফাইল পাওয়া যায়নি বা repository access নেই।'
      : response.status === 409 || response.status === 422
        ? 'GitHub-এ ফাইলটি একই সময়ে বদলেছে। আবার লোড করে চেষ্টা করুন।'
        : 'GitHub অনুরোধ ব্যর্থ হয়েছে। Token, repository ও branch পরীক্ষা করুন।';
    throw httpError(response.status === 404 ? 404 : response.status === 409 || response.status === 422 ? 409 : 502, message);
  }
  return result;
}

async function readGithubJson(filePath) {
  const config = githubConfig();
  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const url = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${encodedPath}?ref=${encodeURIComponent(config.branch)}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (!response.ok) {
    const message = response.status === 404
      ? 'GitHub-এ প্রয়োজনীয় ফাইল পাওয়া যায়নি বা repository access নেই।'
      : 'GitHub থেকে ডেটা লোড করা যায়নি। Token, repository ও branch পরীক্ষা করুন।';
    throw httpError(response.status === 404 ? 404 : 502, message);
  }
  const file = await response.json();
  try {
    return JSON.parse(Buffer.from(file.content.replace(/\s/g, ''), 'base64').toString('utf8'));
  } catch {
    throw httpError(502, 'GitHub-এর JSON ফাইলটি সঠিক নয়।');
  }
}

async function writeGithubFile(filePath, content, message) {
  const config = githubConfig();
  let sha;
  try {
    const current = await githubRequest(filePath, { method: 'GET' });
    sha = current.sha;
  } catch (error) {
    if (error.statusCode !== 404) throw error;
  }

  return githubRequest(filePath, {
    method: 'PUT',
    body: {
      message,
      content: Buffer.from(content).toString('base64'),
      branch: config.branch,
      ...(sha ? { sha } : {}),
    },
  });
}

module.exports = {
  SESSION_COOKIE,
  SESSION_SECONDS,
  adminEmail,
  assertSameOrigin,
  createSession,
  cookieHeader,
  githubConfig,
  httpError,
  readGithubJson,
  readJson,
  requireAdmin,
  safeEqual,
  send,
  sendError,
  readSession,
  writeGithubFile,
};
