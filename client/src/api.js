let token = (() => { try { return localStorage.getItem('sn_token') || ''; } catch { return ''; } })();
async function call(method, path, body) {
  const r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && token) { token = ''; try { localStorage.removeItem('sn_token'); } catch {} }
  if (!r.ok) throw new Error(j.error || 'Request failed');
  return j;
}
export const api = {
  products: all => call('GET', '/products' + (all ? '?all=1' : '')),
  saveProduct: p => (p.id ? call('PUT', '/products/' + p.id, p) : call('POST', '/products', p)),
  delProduct: id => call('DELETE', '/products/' + id),
  settings: () => call('GET', '/settings'),
  saveSettings: o => call('PUT', '/settings', o),
  publicCoupon: () => call('GET', '/coupons/public'),
  validateCoupon: (code, subtotal) => call('POST', '/coupons/validate', { code, subtotal }),
  coupons: () => call('GET', '/coupons'),
  saveCoupon: c => call('POST', '/coupons', c),
  delCoupon: code => call('DELETE', '/coupons/' + encodeURIComponent(code)),
  placeOrder: o => call('POST', '/orders', o),
  orders: () => call('GET', '/orders'),
  setStatus: (id, status) => call('PATCH', `/orders/${id}/status`, { status }),
  track: (type, product_id) => call('POST', '/events', { type, product_id }).catch(() => {}),
  events: () => call('GET', '/events'),
  async login(email, password) { const r = await call('POST', '/auth/login', { email, password }); token = r.token; try { localStorage.setItem('sn_token', token); } catch {} },
  async isAdmin() { if (!token) return false; try { await call('GET', '/auth/me'); return true; } catch { return false; } },
  logout() { token = ''; try { localStorage.removeItem('sn_token'); } catch {} }
};

export function compressImage(file, max = 900) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      res(c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.8));
    }; im.src = fr.result; };
    fr.readAsDataURL(file);
  });
}
