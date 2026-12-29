import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { connect } from './db.js';
import { Product, Order, Coupon, Setting, Event } from './models.js';

const app = express();
app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '4mb' }));

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const secret = () => process.env.JWT_SECRET || (process.env.NODE_ENV === 'test' ? 'test' : null);

app.use((req, res, next) => /^\/api\/(auth|health)/.test(req.path) ? next() : connect().then(() => next(), () => res.status(503).json({ error: 'Database is not connected. Check MONGODB_URI.' })));

function admin(req, res, next) {
  const s = secret(); if (!s) return res.status(503).json({ error: 'Server is not configured (JWT_SECRET missing)' });
  const h = req.headers.authorization || '';
  try { jwt.verify(h.replace(/^Bearer /, ''), s); next(); } catch { res.status(401).json({ error: 'Please log in again' }); }
}

/* ---------- auth ---------- */
const attempts = new Map();
app.post('/api/auth/login', (req, res) => {
  const ip = req.ip, n = (attempts.get(ip) || 0) + 1; attempts.set(ip, n); setTimeout(() => attempts.delete(ip), 15 * 60e3).unref?.();
  if (n > 10) return res.status(429).json({ error: 'Too many attempts. Try again later.' });
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env, s = secret();
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !s) return res.status(503).json({ error: 'Admin login is not configured on the server yet' });
  const { email = '', password = '' } = req.body || {};
  if (!safeEq(email.trim().toLowerCase(), ADMIN_EMAIL.trim().toLowerCase()) || !safeEq(password, ADMIN_PASSWORD)) return res.status(401).json({ error: 'Wrong email or password' });
  attempts.delete(ip);
  res.json({ token: jwt.sign({ role: 'admin' }, s, { expiresIn: '7d' }) });
});
app.get('/api/auth/me', admin, (_req, res) => res.json({ ok: true }));

/* ---------- products ---------- */
const pickProduct = b => {
  const o = {};
  for (const k of ['name', 'name_bn', 'category', 'description', 'image_url']) if (k in b) o[k] = String(b[k] ?? '');
  for (const k of ['price', 'old_price', 'stock', 'stock_cap']) if (k in b) o[k] = b[k] === null || b[k] === '' ? null : Number(b[k]);
  for (const k of ['is_new', 'is_trending', 'active']) if (k in b) o[k] = !!b[k];
  return o;
};
app.get('/api/products', wrap(async (req, res) => {
  let all = false;
  if (req.query.all) { try { jwt.verify((req.headers.authorization || '').replace(/^Bearer /, ''), secret() || ''); all = true; } catch { return res.status(401).json({ error: 'Please log in again' }); } }
  res.json(await Product.find(all ? {} : { active: true }).sort({ created_at: -1 }));
}));
app.post('/api/products', admin, wrap(async (req, res) => res.status(201).json(await Product.create(pickProduct(req.body)))));
app.put('/api/products/:id', admin, wrap(async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, pickProduct(req.body), { new: true, runValidators: true });
  p ? res.json(p) : res.status(404).json({ error: 'Not found' });
}));
app.delete('/api/products/:id', admin, wrap(async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));

/* ---------- settings ---------- */
app.get('/api/settings', wrap(async (_req, res) => {
  const o = {}; (await Setting.find()).forEach(r => { o[r.key] = r.value; }); res.json(o);
}));
app.put('/api/settings', admin, wrap(async (req, res) => {
  const ops = Object.entries(req.body || {}).filter(([k]) => /^[a-z0-9_]{1,40}$/.test(k))
    .map(([key, v]) => ({ updateOne: { filter: { key }, update: { $set: { value: String(v ?? '').slice(0, 1500000) } }, upsert: true } }));
  if (ops.length) await Setting.bulkWrite(ops);
  res.json({ ok: true });
}));

/* ---------- coupons ---------- */
app.get('/api/coupons/public', wrap(async (_req, res) => {
  const c = await Coupon.findOne({ active: true }).sort({ percent: -1 }); res.json(c ? { code: c.code, percent: c.percent } : null);
}));
app.post('/api/coupons/validate', wrap(async (req, res) => {
  const c = await Coupon.findOne({ code: String(req.body.code || '').trim().toUpperCase(), active: true });
  if (!c) return res.status(404).json({ error: 'Invalid coupon' });
  if (Number(req.body.subtotal || 0) < c.min_order) return res.status(400).json({ error: 'Minimum order ' + c.min_order });
  res.json({ code: c.code, percent: c.percent, min_order: c.min_order });
}));
app.get('/api/coupons', admin, wrap(async (_req, res) => res.json(await Coupon.find().sort({ created_at: -1 }))));
app.post('/api/coupons', admin, wrap(async (req, res) => {
  const { code, percent, min_order = 0, active = true } = req.body;
  res.json(await Coupon.findOneAndUpdate({ code: String(code).toUpperCase() }, { code: String(code).toUpperCase(), percent: Number(percent), min_order: Number(min_order), active: !!active }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }));
}));
app.delete('/api/coupons/:code', admin, wrap(async (req, res) => { await Coupon.deleteOne({ code: req.params.code.toUpperCase() }); res.json({ ok: true }); }));

/* ---------- orders ---------- */
const orderNo = () => 'SN-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + crypto.randomInt(1000, 10000);
app.post('/api/orders', wrap(async (req, res) => {
  const { customer_name = '', phone = '', address = '', payment = 'COD', coupon: code = null, items = [] } = req.body || {};
  if (!/^01\d{9}$/.test(phone)) return res.status(400).json({ error: 'Enter a valid phone: 01XXXXXXXXX' });
  if (String(address).trim().length < 5) return res.status(400).json({ error: 'Enter your delivery address' });
  if (!['COD', 'bKash', 'Nagad'].includes(payment)) return res.status(400).json({ error: 'Invalid payment method' });
  if (!Array.isArray(items) || !items.length || items.length > 30) return res.status(400).json({ error: 'Your cart is empty' });
  const taken = [], lines = [];
  const rollback = () => Promise.all(taken.map(t => Product.updateOne({ _id: t.id }, { $inc: { stock: t.qty } })));
  try {
    for (const it of items) {
      const qty = Math.floor(Number(it.qty));
      if (!(qty >= 1 && qty <= 20)) throw Object.assign(new Error('Invalid quantity'), { status: 400 });
      const p = await Product.findOneAndUpdate({ _id: it.id, active: true, stock: { $gte: qty } }, { $inc: { stock: -qty } }, { new: true });
      if (!p) throw Object.assign(new Error('Sorry, an item in your cart just went out of stock'), { status: 409 });
      taken.push({ id: p.id, qty }); lines.push({ id: p.id, name: p.name, price: p.price, qty });
    }
    const st = {}; (await Setting.find()).forEach(r => { st[r.key] = r.value; });
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    let discount = 0, applied = null;
    if (code) { const c = await Coupon.findOne({ code: String(code).toUpperCase(), active: true }); if (c && subtotal >= c.min_order) { discount = Math.round(subtotal * c.percent / 100); applied = c.code; } }
    const fd = Number(st.free_delivery_min) || 5000, fee = Number(st.delivery_fee) || 0;
    const delivery = subtotal - discount >= fd ? 0 : fee;
    const o = await Order.create({ order_no: orderNo(), customer_name: String(customer_name).slice(0, 100), phone, address: String(address).slice(0, 400), payment, coupon: applied, items: lines, subtotal, discount, delivery, total: subtotal - discount + delivery });
    res.status(201).json({ order_no: o.order_no, total: o.total });
  } catch (e) { await rollback(); throw e; }
}));
app.get('/api/orders', admin, wrap(async (_req, res) => res.json(await Order.find().sort({ created_at: -1 }).limit(2000))));
app.patch('/api/orders/:id/status', admin, wrap(async (req, res) => {
  const { status } = req.body, o = await Order.findById(req.params.id);
  if (!o) return res.status(404).json({ error: 'Not found' });
  if (!Order.schema.path('status').enumValues.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  if (status === 'cancelled' && o.status !== 'cancelled') await Promise.all(o.items.map(i => Product.updateOne({ _id: i.id }, { $inc: { stock: i.qty } })));
  if (o.status === 'cancelled' && status !== 'cancelled') await Promise.all(o.items.map(i => Product.updateOne({ _id: i.id, stock: { $gte: i.qty } }, { $inc: { stock: -i.qty } })));
  o.status = status; await o.save(); res.json(o);
}));

/* ---------- events ---------- */
app.post('/api/events', wrap(async (req, res) => {
  const { type, product_id } = req.body || {};
  if (['view', 'cart'].includes(type) && /^[a-f0-9]{24}$/.test(String(product_id))) await Event.create({ type, product_id });
  res.json({ ok: true });
}));
app.get('/api/events', admin, wrap(async (_req, res) => res.json(await Event.find().sort({ created_at: -1 }).limit(20000))));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  if (err.name === 'CastError' || err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error' });
});
export default app;
