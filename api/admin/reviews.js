const {
  httpError,
  readGithubJson,
  requireAdmin,
  send,
  sendError,
} = require('../_lib/admin');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'এই পদ্ধতিটি অনুমোদিত নয়।' });
  }
  const session = await requireAdmin(req, res);
  if (!session) return;

  try {
    const file = await readGithubJson('reviews.json');
    const reviews = Array.isArray(file) ? file : file && Array.isArray(file.reviews) ? file.reviews : null;
    if (!reviews) throw httpError(502, 'reviews.json-এর ফরম্যাট সঠিক নয়।');
    return send(res, 200, { reviews });
  } catch (error) {
    return sendError(res, error);
  }
};
