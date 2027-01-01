import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, compressImage } from './api.js';
import { tk, img, toast, applyTheme } from './util.jsx';

const TABS = [['dash', 'Dashboard'], ['prod', 'Products'], ['ord', 'Orders'], ['cus', 'Customers'], ['inv', 'Inventory'], ['ana', 'Analytics'], ['rep', 'Reports'], ['cpn', 'Coupons'], ['set', 'Profile & settings']];
const ICON = { dash: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z', prod: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', ord: 'M6 3h12l2 5v13H4V8zM4 8h16M9 12h6', cus: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 21c0-3.5 3-6 7-6s7 2.5 7 6M17 8v6M14 11h6', inv: 'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9', ana: 'M3 20h18M6 16l4-5 4 3 5-7', rep: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6', cpn: 'M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4zM10 9l4 6', set: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12a7 7 0 00-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 00-2-1.2L14.2 3h-4l-.4 2.7a7 7 0 00-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 005 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 002 1.2l.4 2.7h4l.4-2.7a7 7 0 002-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z' };
const Ico = ({ k }) => <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[k]} /></svg>;
const DAY = 864e5;
const dl = (name, rows) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' })); a.download = name; a.click(); };

export default function Admin() {
  const [auth, setAuth] = useState(null), [tab, setTab] = useState('dash'), [S, setS] = useState({});
  useEffect(() => { api.isAdmin().then(ok => { setAuth(ok); if (!ok) location.hash = ''; }); api.settings().then(s => { setS(s); applyTheme(s.theme_color); }).catch(() => {}); }, []);
  if (auth === null) return <div id="admin" style={{ display: 'block', padding: 40 }}>Loading…</div>;
  if (!auth) return null;
  const Tab = { dash: Dash, prod: Products, ord: Orders, cus: Customers, inv: Inventory, ana: Analytics, rep: Reports, cpn: Coupons, set: Settings }[tab];
  return <div id="admin">
    <aside className="side">
      <div className="who"><i>{S.logo_url ? <img src={S.logo_url} alt="" /> : 'S'}</i><div><b>{S.shop_name || 'Sharee Niketan'}</b><small>Owner · admin</small></div></div>
      <div className="mh">MENU</div>
      {TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><Ico k={k} />{l}</button>)}
      <div className="sp" />
      <button onClick={() => { location.hash = ''; }}>← View shop</button>
      <button onClick={() => { api.logout(); location.hash = ''; }}>Logout</button>
    </aside>
    <div className="main fx" key={tab}><Tab S={S} setS={setS} /></div>
  </div>;
}

function useData(fn, deps = []) {
  const [d, setD] = useState(null), [err, setErr] = useState('');
  const reload = useCallback(() => fn().then(x => { setD(x); setErr(''); }).catch(e => setErr(e.message)), deps); // eslint-disable-line
  useEffect(() => { reload(); }, [reload]);
  return [d, reload, err];
}
const Head = ({ t, s }) => <><h1>{t}</h1><p className="sub">{s}</p></>;
const Err = ({ e }) => e ? <div className="badge">{e}</div> : null;
const Wait = ({ d, e }) => d ? null : <p style={{ color: 'var(--mute)' }}>{e || 'Loading…'}</p>;

/* ---------- Dashboard ---------- */
function Dash() {
  const [d, , e] = useData(async () => { const [o, p] = await Promise.all([api.orders(), api.products(true)]); return { o, p }; });
  if (!d) return <><Head t="Dashboard" s="Last 7 days compared with the 7 days before." /><Wait d={d} e={e} /></>;
  const { o, p } = d, now = Date.now(), live = o.filter(x => x.status !== 'cancelled');
  const win = (a, b) => live.filter(x => now - new Date(x.created_at) >= a * DAY && now - new Date(x.created_at) < b * DAY);
  const cur = win(0, 7), prev = win(7, 14), rev = l => l.reduce((s, x) => s + x.total, 0);
  const delta = (a, b) => !b ? (a ? '+100%' : '0%') : (a >= b ? '+' : '') + Math.round((a - b) / b * 100) + '%';
  const days = [...Array(14)].map((_, i) => { const t = now - (13 - i) * DAY, k = new Date(t).toLocaleDateString('en-CA'); return { k, r: live.filter(x => new Date(x.created_at).toLocaleDateString('en-CA') === k).reduce((s, x) => s + x.total, 0) }; });
  const mx = Math.max(1, ...days.map(x => x.r)), low = p.filter(x => x.active && x.stock <= 3);
  const byCat = {}; live.forEach(x => x.items.forEach(i => { const c = p.find(z => z.id === i.id)?.category || 'other'; byCat[c] = (byCat[c] || 0) + i.price * i.qty; }));
  return <>
    <Head t="Dashboard" s="Last 7 days compared with the 7 days before." />
    <div className="stat4">
      <div className="c"><small>Revenue (7d)</small><b>{tk(rev(cur))}</b><small>{delta(rev(cur), rev(prev))} vs previous</small></div>
      <div className="c"><small>Orders (7d)</small><b>{cur.length}</b><small>{delta(cur.length, prev.length)} vs previous</small></div>
      <div className="c"><small>New orders waiting</small><b>{o.filter(x => x.status === 'new').length}</b></div>
      <div className="c w"><small>Low or out of stock</small><b>{low.length}</b></div>
    </div>
    <div className="dg b" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
      <div className="panel"><h3 style={{ marginBottom: 10 }}>Revenue, last 14 days</h3>
        <svg viewBox="0 0 560 170" style={{ width: '100%' }}>{days.map((x, i) => <g key={x.k}><rect x={i * 40 + 6} y={150 - x.r / mx * 130} width="28" height={x.r / mx * 130} rx="5" style={{ fill: 'var(--maroon)' }} /><text x={i * 40 + 20} y="166" fontSize="9" textAnchor="middle" fill="#888">{x.k.slice(8)}</text></g>)}</svg></div>
      <div className="panel"><h3 style={{ marginBottom: 10 }}>Sales by category</h3>
        {Object.entries(byCat).map(([c, v]) => <div key={c} style={{ marginBottom: 10 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>{c}</span><b>{tk(v)}</b></div><div className="sbar"><i style={{ width: v / Math.max(...Object.values(byCat)) * 100 + '%', background: 'var(--maroon)' }} /></div></div>)}
        {!Object.keys(byCat).length && <p style={{ color: 'var(--mute)' }}>No sales yet.</p>}</div>
    </div>
    <div className="dg b" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
      <div className="panel"><h3 style={{ marginBottom: 10 }}>Recent orders</h3><table><tbody>{o.slice(0, 6).map(x => <tr key={x.id}><td><b>{x.order_no}</b></td><td>{x.customer_name}</td><td>{tk(x.total)}</td><td><span className={'st ' + x.status}>{x.status}</span></td></tr>)}{!o.length && <tr><td>No orders yet.</td></tr>}</tbody></table></div>
      <div className="panel"><h3 style={{ marginBottom: 10 }}>Needs restocking</h3>{low.map(x => <div key={x.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>{x.name.slice(0, 30)}</span><b>{x.stock}</b></div>)}{!low.length && <p style={{ color: 'var(--mute)' }}>All good.</p>}</div>
    </div>
  </>;
}

/* ---------- Products ---------- */
const capOf = p => Math.max(p.stock_cap || 0, p.stock, 10);
const Bar = ({ p }) => <div className={'sbar ' + (p.stock === 0 ? 'out' : p.stock <= 3 ? 'low' : '')}><i style={{ width: Math.round(p.stock / capOf(p) * 100) + '%' }} /></div>;
function Products() {
  const [ps, reload, e] = useData(() => api.products(true)), [ev] = useData(() => api.events());
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [st, setSt] = useState(''), [sort, setSort] = useState('new'), [edit, setEdit] = useState(null);
  const seen = useMemo(() => { const m = {}; (ev || []).forEach(x => { if (x.type === 'view') m[x.product_id] = (m[x.product_id] || 0) + 1; }); return m; }, [ev]);
  const act = async fn => { try { await fn(); reload(); } catch (x) { toast(x.message); } };
  if (!ps) return <><Head t="Products" s="" /><Wait d={ps} e={e} /></>;
  let list = ps.filter(p => (!q || (p.name + (p.name_bn || '') + p.category).toLowerCase().includes(q.toLowerCase())) && (!cat || p.category === cat) && (!st || (st === 'active' ? p.active : st === 'hidden' ? !p.active : st === 'low' ? p.stock > 0 && p.stock <= 3 : p.stock === 0)));
  list = [...list].sort({ new: () => 0, pa: (a, b) => a.price - b.price, pd: (a, b) => b.price - a.price, sa: (a, b) => a.stock - b.stock, vw: (a, b) => (seen[b.id] || 0) - (seen[a.id] || 0) }[sort]);
  return <>
    <Head t="Products" s={`${ps.length} products. Changes show on the shop at once.`} />
    <div className="tb"><input placeholder="Search products…" value={q} onChange={x => setQ(x.target.value)} />
      <select value={cat} onChange={x => setCat(x.target.value)}><option value="">All categories</option>{[...new Set(ps.map(p => p.category))].map(c => <option key={c}>{c}</option>)}</select>
      <select value={st} onChange={x => setSt(x.target.value)}><option value="">All status</option><option value="active">Visible</option><option value="hidden">Hidden</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
      <select value={sort} onChange={x => setSort(x.target.value)}><option value="new">Newest</option><option value="pa">Price: low to high</option><option value="pd">Price: high to low</option><option value="sa">Stock: lowest first</option><option value="vw">Most viewed</option></select>
      <button className="btn" onClick={() => setEdit({})}>+ Add new</button></div>
    <div className="panel"><table><thead><tr><th></th><th>Product</th><th>Price</th><th>Stock</th><th>Views</th><th>Active</th><th>Discount</th><th></th></tr></thead><tbody>
      {list.map(p => <tr key={p.id}><td><img src={img(p)} alt="" /></td>
        <td><b>{p.name}</b><br /><small style={{ color: 'var(--mute)' }}>{p.category} · ID {p.id.slice(-6)}{p.is_new ? ' · New' : ''}{p.is_trending ? ' · Trending' : ''}</small></td>
        <td><b>{tk(p.price)}</b>{p.old_price ? <><br /><s style={{ color: 'var(--mute)' }}>{tk(p.old_price)}</s></> : null}</td>
        <td style={{ minWidth: 130 }}><div style={{ whiteSpace: 'nowrap' }}><button className="mini" onClick={() => act(() => api.saveProduct({ id: p.id, stock: Math.max(0, p.stock - 1) }))}>−</button> <b>{p.stock}</b> <button className="mini" onClick={() => act(() => api.saveProduct({ id: p.id, stock: p.stock + 1 }))}>+</button></div><Bar p={p} /></td>
        <td>{seen[p.id] || 0}</td>
        <td><span className={'sw' + (p.active ? ' on' : '')} onClick={() => act(() => api.saveProduct({ id: p.id, active: !p.active }))} /></td>
        <td style={{ whiteSpace: 'nowrap' }}>{[10, 20].map(d => <button key={d} className="btn sm ghost" onClick={() => act(() => { const b = p.old_price || p.price; return api.saveProduct({ id: p.id, old_price: b, price: Math.round(b * (100 - d) / 100) }); })}>−{d}%</button>)} {p.old_price ? <button className="btn sm ghost" onClick={() => act(() => api.saveProduct({ id: p.id, price: p.old_price, old_price: null }))}>Reset</button> : null}</td>
        <td style={{ whiteSpace: 'nowrap' }}><button className="btn sm" onClick={() => setEdit(p)}>Edit</button> <button className="btn sm danger" onClick={() => confirm('Delete this product permanently?') && act(() => api.delProduct(p.id))}>Delete</button></td></tr>)}
      {!list.length && <tr><td colSpan="8">No products match.</td></tr>}</tbody></table></div>
    {edit && <ProductForm p={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
  </>;
}
function ProductForm({ p, onClose, onSaved }) {
  const [f, setF] = useState({ name: '', name_bn: '', category: 'saree', description: '', price: '', old_price: '', stock: 0, stock_cap: '', image_url: '', is_new: false, is_trending: false, active: true, ...p, old_price: p.old_price ?? '', stock_cap: p.stock_cap ?? '' });
  const [busy, setBusy] = useState(false); const set = (k, v) => setF(o => ({ ...o, [k]: v }));
  const pick = async e => { const file = e.target.files[0]; if (!file) return; try { set('image_url', await compressImage(file)); } catch { toast('Could not read that image'); } };
  const save = async () => {
    if (!f.name.trim() || f.price === '' || Number(f.price) < 0) return toast('Name and price are required');
    setBusy(true);
    try { const { id, created_at, updated_at, ...rest } = f; await api.saveProduct({ ...(p.id ? { id: p.id } : {}), ...rest, price: Number(f.price), old_price: f.old_price === '' ? null : Number(f.old_price), stock: Number(f.stock) || 0, stock_cap: f.stock_cap === '' ? null : Number(f.stock_cap) }); toast('Saved'); onSaved(); }
    catch (e) { toast(e.message); setBusy(false); }
  };
  return <div className="ov on"><div className="modal" style={{ maxWidth: 640 }}><button className="x" onClick={onClose}>×</button>
    <h3 className="serif" style={{ color: 'var(--maroon)', marginBottom: 12 }}>{p.id ? 'Edit product' : 'New product'}</h3>
    <div className="f2">
      <label>Name</label><input value={f.name} onChange={e => set('name', e.target.value)} />
      <label>Name in Bangla (optional)</label><input value={f.name_bn || ''} onChange={e => set('name_bn', e.target.value)} />
      <label>Category</label><input value={f.category} onChange={e => set('category', e.target.value)} list="cats" /><datalist id="cats"><option value="saree" /><option value="bangle" /></datalist>
      <label>Description</label><textarea rows="3" value={f.description || ''} onChange={e => set('description', e.target.value)} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div><label>Price (৳)</label><input type="number" min="0" value={f.price} onChange={e => set('price', e.target.value)} /></div>
        <div><label>Old price (optional, shows discount)</label><input type="number" min="0" value={f.old_price} onChange={e => set('old_price', e.target.value)} /></div>
        <div><label>Stock</label><input type="number" min="0" value={f.stock} onChange={e => set('stock', e.target.value)} /></div>
        <div><label>Full-stock level (for the stock bar)</label><input type="number" min="0" value={f.stock_cap} placeholder="e.g. 20" onChange={e => set('stock_cap', e.target.value)} /></div></div>
      <label>Photo</label><div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><img src={img(f)} alt="" style={{ width: 70, height: 84, objectFit: 'cover', borderRadius: 10 }} /><input type="file" accept="image/*" onChange={pick} /></div>
      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', margin: '6px 0' }}>{[['is_new', 'New'], ['is_trending', 'Trending'], ['active', 'Visible on shop']].map(([k, l]) => <label key={k} style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={!!f[k]} onChange={e => set(k, e.target.checked)} />{l}</label>)}</div>
    </div>
    <button className="btn" style={{ width: '100%' }} disabled={busy} onClick={save}>Save product</button></div></div>;
}

/* ---------- Orders ---------- */
const FLOW = ['new', 'confirmed', 'packing', 'shipped', 'delivered'], FL = { new: 'Order placed', confirmed: 'Confirmed', packing: 'Packing', shipped: 'On the way', delivered: 'Delivered' };
const NEXT = { new: ['confirmed', 'Confirm order'], confirmed: ['packing', 'Start packing'], packing: ['shipped', 'Mark shipped'], shipped: ['delivered', 'Mark delivered'] };
const OF = { all: ['All', () => true], new: ['New', o => o.status === 'new'], ship: ['To ship', o => ['confirmed', 'packing'].includes(o.status)], way: ['On the way', o => o.status === 'shipped'], done: ['Delivered', o => o.status === 'delivered'], cx: ['Cancelled', o => o.status === 'cancelled'] };
function Orders() {
  const [os, reload, e] = useData(api.orders), [fl, setFl] = useState('all');
  const adv = async (id, s) => { try { await api.setStatus(id, s); toast('Order updated'); reload(); } catch (x) { toast(x.message); } };
  if (!os) return <><Head t="Orders" s="" /><Wait d={os} e={e} /></>;
  return <><Head t="Orders" s="Move each order step by step until it is delivered." />
    <div className="chips">{Object.entries(OF).map(([k, [l, fn]]) => <button key={k} className={fl === k ? 'on' : ''} onClick={() => setFl(k)}>{l}<b>{os.filter(fn).length}</b></button>)}</div>
    {os.filter(OF[fl][1]).map(o => { const i = FLOW.indexOf(o.status), cx = o.status === 'cancelled', nx = NEXT[o.status];
      return <div className="ocard" key={o.id}><div className="oh"><div><b>{o.order_no}</b> <span className={'st ' + o.status}>{o.status === 'shipped' ? 'on the way' : o.status}</span><br /><small style={{ color: 'var(--mute)' }}>{new Date(o.created_at).toLocaleString()}</small></div><div style={{ textAlign: 'right' }}><b style={{ fontSize: 20 }}>{tk(o.total)}</b><br /><small style={{ color: 'var(--mute)' }}>{o.payment}{o.coupon ? ' · ' + o.coupon : ''}</small></div></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, fontSize: 14 }}><div><b>{o.customer_name}</b><br /><a href={'tel:' + o.phone}>{o.phone}</a><br /><small>{o.address}</small></div><div>{o.items.map((it, k) => <div key={k}>{it.qty}× {it.name}</div>)}</div></div>
        {!cx && <div className="tl">{FLOW.map((k, j) => <span key={k} style={{ display: 'contents' }}>{j > 0 && <div className={'ln' + (j <= i ? ' d' : '')} />}<div className={'s' + (j < i ? ' d' : j === i ? ' c' : '')}><i>{j < i ? '✓' : j + 1}</i>{FL[k]}</div></span>)}</div>}
        <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>{nx && <button className="btn sm" onClick={() => adv(o.id, nx[0])}>{nx[1]}</button>}{!cx && o.status !== 'delivered' && <button className="btn sm danger" onClick={() => confirm('Cancel this order? Stock will be returned.') && adv(o.id, 'cancelled')}>Cancel order</button>}{cx && <button className="btn sm ghost" onClick={() => adv(o.id, 'new')}>Reopen</button>}</div></div>; })}
    {!os.filter(OF[fl][1]).length && <div className="panel">No orders here yet.</div>}</>;
}

/* ---------- Customers ---------- */
function Customers() {
  const [os, , e] = useData(api.orders);
  if (!os) return <><Head t="Customers" s="" /><Wait d={os} e={e} /></>;
  const mp = {}; os.filter(o => o.status !== 'cancelled').forEach(o => { const c = mp[o.phone] || (mp[o.phone] = { phone: o.phone, name: o.customer_name, address: o.address, n: 0, sum: 0, last: o.created_at }); c.n++; c.sum += o.total; if (o.created_at > c.last) c.last = o.created_at; });
  const cs = Object.values(mp).sort((a, b) => b.sum - a.sum), tot = cs.reduce((a, c) => a + c.sum, 0);
  return <><Head t="Customers" s="Everyone who has ordered from you, built from your orders." />
    <div className="stat4"><div className="c"><small>Customers</small><b>{cs.length}</b></div><div className="c"><small>Repeat customers</small><b>{cs.filter(c => c.n > 1).length}</b></div><div className="c"><small>Total spent</small><b>{tk(tot)}</b></div><div className="c"><small>Avg per customer</small><b>{tk(cs.length ? Math.round(tot / cs.length) : 0)}</b></div></div>
    <div className="panel"><table><thead><tr><th>Customer</th><th>Phone</th><th>Address</th><th>Orders</th><th>Spent</th><th>Last order</th><th></th></tr></thead><tbody>
      {cs.map(c => <tr key={c.phone}><td><b>{c.name || '-'}</b></td><td>{c.phone}</td><td><small>{c.address}</small></td><td>{c.n}</td><td><b>{tk(c.sum)}</b></td><td>{new Date(c.last).toLocaleDateString()}</td><td><a className="btn sm ghost" target="_blank" rel="noreferrer" href={'https://wa.me/' + c.phone.replace(/\D/g, '').replace(/^0/, '880')}>WhatsApp</a></td></tr>)}
      {!cs.length && <tr><td colSpan="7">No customers yet.</td></tr>}</tbody></table></div></>;
}

/* ---------- Inventory ---------- */
function Inventory() {
  const [ps, reload, e] = useData(() => api.products(true));
  const save = async (id, o) => { try { await api.saveProduct({ id, ...o }); toast('Saved'); reload(); } catch (x) { toast(x.message); } };
  if (!ps) return <><Head t="Inventory" s="" /><Wait d={ps} e={e} /></>;
  const act = ps.filter(p => p.active), low = ps.filter(p => p.stock > 0 && p.stock <= 3), out = ps.filter(p => p.stock === 0);
  return <><Head t="Inventory" s="Type a new number and press Tab or click away to save." />
    <div className="stat4"><div className="c"><small>Units in stock</small><b>{act.reduce((a, p) => a + p.stock, 0)}</b></div><div className="c"><small>Stock value</small><b>{tk(act.reduce((a, p) => a + p.stock * p.price, 0))}</b></div><div className="c w"><small>Low stock (3 or less)</small><b>{low.length}</b></div><div className="c r"><small>Out of stock</small><b>{out.length}</b></div></div>
    <div className="panel"><table><thead><tr><th></th><th>Product</th><th>Stock</th><th>Level</th><th>Full level</th></tr></thead><tbody>
      {[...ps].sort((a, b) => a.stock - b.stock).map(p => <tr key={p.id + p.stock}><td><img src={img(p)} alt="" /></td><td><b>{p.name}</b><br /><small style={{ color: 'var(--mute)' }}>{p.category}{p.active ? '' : ' · hidden'}</small></td>
        <td><input type="number" min="0" defaultValue={p.stock} style={{ width: 84 }} onBlur={x => Number(x.target.value) !== p.stock && save(p.id, { stock: Math.max(0, parseInt(x.target.value) || 0) })} /></td><td style={{ minWidth: 140 }}><Bar p={p} /></td>
        <td><input type="number" min="0" defaultValue={p.stock_cap || ''} placeholder="auto" style={{ width: 84 }} onBlur={x => Number(x.target.value || 0) !== (p.stock_cap || 0) && save(p.id, { stock_cap: parseInt(x.target.value) || null })} /></td></tr>)}</tbody></table></div></>;
}

/* ---------- Analytics ---------- */
function Analytics() {
  const [d, , e] = useData(async () => { const [o, p, ev] = await Promise.all([api.orders(), api.products(true), api.events()]); return { o, p, ev }; });
  if (!d) return <><Head t="Analytics" s="" /><Wait d={d} e={e} /></>;
  const { o, p, ev } = d, live = o.filter(x => x.status !== 'cancelled');
  const views = ev.filter(x => x.type === 'view').length, carts = ev.filter(x => x.type === 'cart').length, units = live.reduce((s, x) => s + x.items.reduce((a, i) => a + i.qty, 0), 0);
  const funnel = [['Product views', views], ['Added to cart', carts], ['Orders placed', live.length]], fm = Math.max(1, views);
  const rank = p.map(x => ({ x, v: ev.filter(z => z.type === 'view' && z.product_id === x.id).length })).sort((a, b) => b.v - a.v).slice(0, 6);
  const hrs = Array(24).fill(0); live.forEach(x => { hrs[new Date(x.created_at).getHours()]++; }); const hm = Math.max(1, ...hrs);
  const pay = {}; live.forEach(x => { pay[x.payment] = (pay[x.payment] || 0) + 1; });
  return <><Head t="Analytics" s="How shoppers move from viewing to buying, and when they order." />
    <div className="dg b" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <div className="panel"><h3 style={{ marginBottom: 12 }}>Sales funnel</h3>{funnel.map(([l, v]) => <div key={l} style={{ marginBottom: 12 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{l}</span><b>{v}</b></div><div className="sbar" style={{ height: 12 }}><i style={{ width: Math.max(2, v / fm * 100) + '%', background: 'var(--maroon)' }} /></div></div>)}
        <small style={{ color: 'var(--mute)' }}>{views ? Math.round(live.length / views * 100) : 0}% of views end in an order. {units} units sold.</small></div>
      <div className="panel"><h3 style={{ marginBottom: 12 }}>Most viewed products</h3>{rank.map(r => <div key={r.x.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}><span>{r.x.name.slice(0, 34)}</span><b>{r.v}</b></div>)}</div>
    </div>
    <div className="dg b" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
      <div className="panel"><h3 style={{ marginBottom: 12 }}>Orders by hour</h3><div style={{ display: 'grid', gridTemplateColumns: 'repeat(24,1fr)', gap: 4, alignItems: 'end', height: 90 }}>{hrs.map((v, h) => <div key={h} title={`${h}:00 · ${v}`} style={{ height: Math.max(4, v / hm * 90), background: 'var(--maroon)', opacity: v ? 1 : .15, borderRadius: 4 }} />)}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--mute)', marginTop: 4 }}><span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>11pm</span></div></div>
      <div className="panel"><h3 style={{ marginBottom: 12 }}>Payment methods</h3>{Object.entries(pay).map(([k, v]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}><span>{k}</span><b>{v}</b></div>)}{!Object.keys(pay).length && <p style={{ color: 'var(--mute)' }}>No orders yet.</p>}</div>
    </div></>;
}

/* ---------- Reports ---------- */
function Reports() {
  const [os, , e] = useData(api.orders), [per, setPer] = useState(30);
  if (!os) return <><Head t="Reports" s="" /><Wait d={os} e={e} /></>;
  const inr = os.filter(o => o.status !== 'cancelled' && (!per || Date.now() - new Date(o.created_at) < per * DAY)), rev = inr.reduce((a, o) => a + o.total, 0), byP = {}, byD = {};
  inr.forEach(o => { const d = new Date(o.created_at).toLocaleDateString('en-CA'), x = byD[d] || (byD[d] = { n: 0, r: 0 }); x.n++; x.r += o.total; o.items.forEach(i => { const y = byP[i.name] || (byP[i.name] = { u: 0, r: 0 }); y.u += i.qty; y.r += i.qty * i.price; }); });
  return <><Head t="Reports" s="Sales summary you can download for your records." />
    <div className="tb"><select value={per} onChange={x => setPer(+x.target.value)}>{[[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days'], [0, 'All time']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <button className="btn" onClick={() => dl('orders.csv', [['Order', 'Date', 'Customer', 'Phone', 'Payment', 'Status', 'Total'], ...inr.map(o => [o.order_no, o.created_at, o.customer_name, o.phone, o.payment, o.status, o.total])])}>Download CSV</button></div>
    <div className="stat4"><div className="c"><small>Revenue</small><b>{tk(rev)}</b></div><div className="c"><small>Orders</small><b>{inr.length}</b></div><div className="c"><small>Units sold</small><b>{Object.values(byP).reduce((a, x) => a + x.u, 0)}</b></div><div className="c"><small>Average order</small><b>{tk(inr.length ? Math.round(rev / inr.length) : 0)}</b></div></div>
    <div className="dg b" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <div className="panel"><h3 style={{ marginBottom: 10 }}>Sales by product</h3><table><thead><tr><th>Product</th><th>Units</th><th>Revenue</th></tr></thead><tbody>{Object.entries(byP).sort((a, b) => b[1].r - a[1].r).map(([n, x]) => <tr key={n}><td>{n}</td><td>{x.u}</td><td>{tk(x.r)}</td></tr>)}{!inr.length && <tr><td colSpan="3">No sales in this period.</td></tr>}</tbody></table></div>
      <div className="panel"><h3 style={{ marginBottom: 10 }}>Sales by day</h3><table><thead><tr><th>Date</th><th>Orders</th><th>Revenue</th></tr></thead><tbody>{Object.entries(byD).sort((a, b) => b[0].localeCompare(a[0])).map(([d, x]) => <tr key={d}><td>{d}</td><td>{x.n}</td><td>{tk(x.r)}</td></tr>)}{!inr.length && <tr><td colSpan="3">No sales in this period.</td></tr>}</tbody></table></div>
    </div></>;
}

/* ---------- Coupons ---------- */
function Coupons() {
  const [cs, reload, e] = useData(api.coupons), [f, setF] = useState({ code: '', percent: 10, min_order: 0 });
  const run = async fn => { try { await fn(); reload(); } catch (x) { toast(x.message); } };
  if (!cs) return <><Head t="Coupons" s="" /><Wait d={cs} e={e} /></>;
  return <><Head t="Coupons" s="Discount codes customers can use at checkout." />
    <div className="tb"><input placeholder="CODE" value={f.code} onChange={x => setF({ ...f, code: x.target.value.toUpperCase() })} /><input type="number" placeholder="% off" value={f.percent} onChange={x => setF({ ...f, percent: x.target.value })} /><input type="number" placeholder="Min order ৳" value={f.min_order} onChange={x => setF({ ...f, min_order: x.target.value })} />
      <button className="btn" onClick={() => f.code && run(async () => { await api.saveCoupon({ ...f, active: true }); setF({ code: '', percent: 10, min_order: 0 }); })}>Add coupon</button></div>
    <div className="panel"><table><thead><tr><th>Code</th><th>Discount</th><th>Min order</th><th>Active</th><th></th></tr></thead><tbody>
      {cs.map(c => <tr key={c.code}><td><b>{c.code}</b></td><td>{c.percent}%</td><td>{tk(c.min_order)}</td><td><span className={'sw' + (c.active ? ' on' : '')} onClick={() => run(() => api.saveCoupon({ ...c, active: !c.active }))} /></td><td><button className="btn sm danger" onClick={() => run(() => api.delCoupon(c.code))}>Delete</button></td></tr>)}
      {!cs.length && <tr><td colSpan="5">No coupons yet.</td></tr>}</tbody></table></div></>;
}

/* ---------- Settings ---------- */
const SWATCH = ['#a8741f', '#8a1538', '#1f6f4a', '#0f6b73', '#1f3a6e', '#5b2a86', '#6b3f1d'];
function Settings({ S, setS }) {
  const [f, setF] = useState(null), [pw, setPw] = useState('');
  useEffect(() => { api.settings().then(setF).catch(() => {}); }, []);
  if (!f) return <><Head t="Profile & settings" s="" /><p>Loading…</p></>;
  const set = (k, v) => setF(o => ({ ...o, [k]: v }));
  const up = k => async e => { const file = e.target.files[0]; if (file) try { set(k, await compressImage(file, k === 'logo_url' ? 400 : 1100)); } catch { toast('Could not read that image'); } };
  const save = async () => { try { await api.saveSettings(f); setS(f); applyTheme(f.theme_color); toast('Saved'); } catch (e) { toast(e.message); } };
  const Img = ({ k, label }) => <div><label>{label}</label><div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{f[k] ? <img src={f[k]} alt="" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 10 }} /> : <span style={{ width: 64 }} />}<input type="file" accept="image/*" onChange={up(k)} />{f[k] && <button className="btn sm ghost" onClick={() => set(k, '')}>Remove</button>}</div></div>;
  return <><Head t="Profile & settings" s="Everything here updates the live shop." />
    <div className="panel f2">
      <h3>Shop</h3><label>Shop name</label><input value={f.shop_name || ''} onChange={e => set('shop_name', e.target.value)} />
      <label>WhatsApp number (with 880, no +)</label><input value={f.whatsapp || ''} onChange={e => set('whatsapp', e.target.value)} />
      <label>Announcement bar (English)</label><input value={f.announcement || ''} onChange={e => set('announcement', e.target.value)} />
      <label>Announcement bar (Bangla)</label><input value={f.announcement_bn || ''} onChange={e => set('announcement_bn', e.target.value)} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><div><label>Delivery fee (৳)</label><input type="number" value={f.delivery_fee || ''} onChange={e => set('delivery_fee', e.target.value)} /></div><div><label>Free delivery over (৳)</label><input type="number" value={f.free_delivery_min || ''} onChange={e => set('free_delivery_min', e.target.value)} /></div></div>
      <label>Sale ends</label><input type="datetime-local" value={f.sale_end ? new Date(new Date(f.sale_end) - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ''} onChange={e => e.target.value && set('sale_end', new Date(e.target.value).toISOString())} />
    </div>
    <div className="panel f2"><h3>Look</h3><label>Theme colour</label>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>{SWATCH.map(c => <button key={c} onClick={() => set('theme_color', c)} style={{ width: 34, height: 34, borderRadius: '50%', background: c, boxShadow: f.theme_color === c ? '0 0 0 3px #fff, 0 0 0 5px ' + c : 'none' }} />)}<input type="color" style={{ width: 44, padding: 2 }} value={f.theme_color || '#a8741f'} onChange={e => set('theme_color', e.target.value)} /></div>
      <Img k="logo_url" label="Page logo" /><Img k="hero_1" label="Hero photo 1" /><Img k="hero_2" label="Hero photo 2 (centre)" /><Img k="hero_3" label="Hero photo 3" /><Img k="hero_sale" label="Sale slide photo" />
    </div>
    <button className="btn" onClick={save}>Save settings</button>
  </>;
}
