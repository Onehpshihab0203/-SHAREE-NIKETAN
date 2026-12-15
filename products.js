const {
  assertSameOrigin,
  httpError,
  readGithubJson,
  readJson,
  requireAdmin,
  send,
  sendError,
  writeGithubFile,
} = require('../_lib/admin');

function validateProducts(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !Array.isArray(value.products)) {
    throw httpError(400, 'পণ্যের ডেটা সঠিক নয়।');
  }
  const ids = new Set();
  for (const product of value.products) {
    if (!product || typeof product !== 'object' || Array.isArray(product)) {
      throw httpError(400, 'একটি পণ্যের তথ্য সঠিক নয়।');
    }
    if (typeof product.id !== 'string' || !product.id.trim() || ids.has(product.id)) {
      throw httpError(400, 'প্রতিটি পণ্যের আলাদা ID থাকতে হবে।');
    }
    if (typeof product.name !== 'string' || !product.name.trim()) {
      throw httpError(400, 'প্রতিটি পণ্যের নাম লিখুন।');
    }
    if (!['saree', 'bangle'].includes(product.category)) {
      throw httpError(400, 'পণ্যের ক্যাটাগরি সঠিক নয়।');
    }
    if (!Number.isFinite(product.price) || product.price < 0 ||
        !Number.isFinite(product.stock) || product.stock < 0) {
      throw httpError(400, 'দাম ও স্টক শূন্য বা তার বেশি সংখ্যা হতে হবে।');
    }
    if (product.oldPrice !== undefined && (!Number.isFinite(product.oldPrice) || product.oldPrice < 0)) {
      throw httpError(400, 'আগের দাম শূন্য বা তার বেশি সংখ্যা হতে হবে।');
    }
    if (product.images !== undefined &&
        (!Array.isArray(product.images) || product.images.some(image => typeof image !== 'string'))) {
      throw httpError(400, 'পণ্যের ছবির তালিকা সঠিক নয়।');
    }
    if (product.tags !== undefined &&
        (!Array.isArray(product.tags) || product.tags.some(tag => typeof tag !== 'string'))) {
      throw httpError(400, 'পণ্যের tag তালিকা সঠিক নয়।');
    }
    ids.add(product.id);
  }
}

module.exports = async function handler(req, res) {
  if (!['GET', 'PUT'].includes(req.method)) {
    res.setHeader('Allow', 'GET, PUT');
    return send(res, 405, { error: 'এই পদ্ধতিটি অনুমোদিত নয়।' });
  }
  const session = await requireAdmin(req, res);
  if (!session) return;

  try {
    if (req.method === 'GET') {
      const data = await readGithubJson('products.json');
      return send(res, 200, data);
    }

    assertSameOrigin(req);
    const data = await readJson(req);
    validateProducts(data);
    await writeGithubFile('products.json', JSON.stringify(data, null, 2), 'Update products from admin dashboard');
    return send(res, 200, { saved: true });
  } catch (error) {
    return sendError(res, error);
  }
};
