const {
  assertSameOrigin,
  cookieHeader,
  send,
  sendError,
} = require('../_lib/admin');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'এই পদ্ধতিটি অনুমোদিত নয়।' });
  }
  try {
    assertSameOrigin(req);
    return send(res, 200, { authenticated: false }, {
      'Set-Cookie': cookieHeader('', req, 0),
    });
  } catch (error) {
    return sendError(res, error);
  }
};
