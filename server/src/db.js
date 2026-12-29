import mongoose from 'mongoose';
import { Product, Setting, Coupon } from './models.js';
import seed from './seed.json' with { type: 'json' };

let conn = null;
export async function connect() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  conn = conn || mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 }).then(seedIfEmpty);
  try { await conn; } catch (e) { conn = null; throw e; }
}

async function seedIfEmpty() {
  if ((await Product.estimatedDocumentCount()) === 0) await Product.insertMany(seed.products.map(p => ({ active: true, ...p })));
  if ((await Setting.estimatedDocumentCount()) === 0) {
    const sale_end = new Date(Date.now() + 16 * 864e5).toISOString();
    await Setting.insertMany(Object.entries({ ...seed.settings, sale_end }).map(([key, value]) => ({ key, value: String(value) })));
  }
  if ((await Coupon.estimatedDocumentCount()) === 0) await Coupon.insertMany(seed.coupons);
}
