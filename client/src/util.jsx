import { useEffect, useState } from "react";
export const tk = n => '৳' + Number(n || 0).toLocaleString('en-US');
export const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const lset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const discPct = p => (p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0);
export function shade(hex, f) { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.round(v * f).toString(16).padStart(2, '0')).join(''); }
export function applyTheme(c) { c = /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#a8741f'; const r = document.documentElement.style; r.setProperty('--maroon', c); r.setProperty('--maroon-d', shade(c, 0.58)); }
export function ph(name = 'x', cat) {
  const hues = { saree: [330, 20], bangle: [280, 40] }[cat] || [350, 30]; let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 60;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hues[0] + h},55%,32%)"/><stop offset="1" stop-color="hsl(${hues[1] + h},70%,62%)"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
export const img = p => p.image_url || ph(p.name, p.category);
export function toast(m) { window.dispatchEvent(new CustomEvent('sn-toast', { detail: m })); }
export function Toast() {
  const [m, setM] = useState('');
  useEffect(() => { let t; const f = e => { setM(e.detail); clearTimeout(t); t = setTimeout(() => setM(''), 2200); }; window.addEventListener('sn-toast', f); return () => window.removeEventListener('sn-toast', f); }, []);
  return <div className={'toast' + (m ? ' on' : '')}>{m}</div>;
}
export function useHash() {
  const [h, setH] = useState(location.hash);
  useEffect(() => { const f = () => setH(location.hash); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return h;
}
