const {
  adminEmail,
  assertSameOrigin,
  createSession,
  cookieHeader,
  httpError,
  readJson,
  safeEqual,
  send,
  sendError,
} = require('../_lib/admin');

const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'এই পদ্ধতিটি অনুমোদিত নয়।' });
  }

  try {
    assertSameOrigin(req);
    const password = process.env.ADMIN_PASSWORD;
    if (!password) throw httpError(503, 'Vercel-এ ADMIN_PASSWORD সেট করা নেই।');

    const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
    const now = Date.now();
    const record = attempts.get(ip);
    if (record && record.until > now && record.count >= MAX_ATTEMPTS) {
      throw httpError(429, 'অনেকবার চেষ্টা করা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।');
    }

    const body = await readJson(req);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw httpError(400, 'লগইন তথ্য সঠিক নয়।');
    }
    const email = String(body.email || '').trim().toLowerCase();
    const submittedPassword = String(body.password || '');
    if (!safeEqual(email, adminEmail()) || !safeEqual(submittedPassword, password)) {
      const current = record && record.until > now ? record : { count: 0, until: now + WINDOW_MS };
      current.count += 1;
      attempts.set(ip, current);
      throw httpError(401, 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।');
    }

    attempts.delete(ip);
    return send(res, 200, { authenticated: true }, {
      'Set-Cookie': cookieHeader(createSession(email), req),
    });
  } catch (error) {
    return sendError(res, error);
  }
};
