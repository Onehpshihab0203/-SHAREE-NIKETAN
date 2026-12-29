import mongoose from 'mongoose';
const { Schema, model, models } = mongoose;
const opts = {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: { virtuals: true, versionKey: false, transform: (_d, r) => { r.id = String(r._id); delete r._id; return r; } }
};

export const Product = models.Product || model('Product', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  name_bn: { type: String, trim: true, maxlength: 200 },
  category: { type: String, required: true, trim: true, lowercase: true, maxlength: 40 },
  description: { type: String, maxlength: 2000 },
  price: { type: Number, required: true, min: 0 },
  old_price: { type: Number, min: 0, default: null },
  stock: { type: Number, default: 0, min: 0 },
  stock_cap: { type: Number, min: 0, default: null },
  image_url: { type: String, maxlength: 1500000 },
  is_new: { type: Boolean, default: false },
  is_trending: { type: Boolean, default: false },
  active: { type: Boolean, default: true }
}, opts));

export const Order = models.Order || model('Order', new Schema({
  order_no: { type: String, index: true },
  customer_name: String, phone: String, address: String, payment: String, coupon: { type: String, default: null },
  items: [{ _id: false, id: String, name: String, price: Number, qty: Number }],
  subtotal: Number, discount: Number, delivery: Number, total: Number,
  status: { type: String, default: 'new', enum: ['new', 'confirmed', 'packing', 'shipped', 'delivered', 'cancelled'] }
}, opts));

export const Coupon = models.Coupon || model('Coupon', new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 30 },
  percent: { type: Number, required: true, min: 1, max: 90 },
  min_order: { type: Number, default: 0, min: 0 },
  active: { type: Boolean, default: true }
}, opts));

export const Setting = models.Setting || model('Setting', new Schema({
  key: { type: String, required: true, unique: true }, value: { type: String, default: '' }
}, opts));

export const Event = models.Event || model('Event', new Schema({
  type: { type: String, enum: ['view', 'cart'], required: true }, product_id: String
}, { timestamps: { createdAt: 'created_at', updatedAt: false }, toJSON: opts.toJSON }));
