const crypto = require('node:crypto');
const {
  assertSameOrigin,
  httpError,
  readJson,
  requireAdmin,
  send,
  sendError,
  writeGithubFile,
} = require('../_lib/admin');

const MAX_IMAGE_BYTES = Math.floor(2.8 * 1024 * 1024);
const TYPES = {
  'image/jpeg': { ext: 'jpg', matches: buffer => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff },
  'image/png': { ext: 'png', matches: buffer => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  'image/webp': { ext: 'webp', matches: buffer => buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP' },
};

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'এই পদ্ধতিটি অনুমোদিত নয়।' });
  }
  const session = await requireAdmin(req, res);
  if (!session) return;

  try {
    assertSameOrigin(req);
    const body = await readJson(req, 4 * 1024 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw httpError(400, 'ছবির ডেটা সঠিক নয়।');
    }
    const contentType = String(body.contentType || '').toLowerCase();
    const type = TYPES[contentType];
    if (!type || typeof body.imageData !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.imageData)) {
      throw httpError(400, 'শুধু JPG, PNG বা WEBP ছবি আপলোড করুন।');
    }

    const image = Buffer.from(body.imageData, 'base64');
    if (!image.length || image.length > MAX_IMAGE_BYTES) {
      throw httpError(413, 'ছবির আকার ২.৮ MB-এর কম হতে হবে।');
    }
    if (!type.matches(image)) throw httpError(400, 'ছবির ফাইলটি সঠিক নয়। আবার চেষ্টা করুন।');

    const filePath = `images/products/${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${type.ext}`;
    await writeGithubFile(filePath, image, `Upload product image ${filePath}`);
    return send(res, 201, { path: filePath });
  } catch (error) {
    return sendError(res, error);
  }
};
