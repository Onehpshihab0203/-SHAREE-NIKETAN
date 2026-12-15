const { readSession, send, sendError } = require('../_lib/admin');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'এই পদ্ধতিটি অনুমোদিত নয়।' });
  }
  try {
    const session = readSession(req);
    if (!session) return send(res, 401, { error: 'অ্যাডমিন হিসেবে লগইন করুন।' });
    return send(res, 200, { authenticated: true, email: session.email });
  } catch (error) {
    return sendError(res, error);
  }
};
