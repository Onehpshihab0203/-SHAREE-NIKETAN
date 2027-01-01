import { useEffect, useMemo, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { api } from './api.js';
import { I } from './i18n.js';
import { tk, ls, lset, discPct, ph, img, toast } from './util.jsx';

gsap.registerPlugin(ScrollTrigger);

const catName = (c, lang) => ({ saree: { en: 'Sarees', bn: 'শাড়ি' }, bangle: { en: 'Bangles', bn: 'চুড়ি' } }[c]?.[lang]) || c.charAt(0).toUpperCase() + c.slice(1);

export default function Shop() {
  const [P, setP] = useState([]), [S, setS] = useState({}), [cp, setCp] = useState(null), [err, setErr] = useState('');
  const [lang, setLang] = useState(ls('sn_lang', 'en')), [cart, setCart] = useState(ls('sn_cart', [])), [wl, setWl] = useState(ls('sn_wl', []));
  const [cat, setCat] = useState('all'), [q, setQ] = useState(''), [sort, setSort] = useState('new');
  const [slide, setSlide] = useState(0), [hover, setHover] = useState(false), [navOpen, setNavOpen] = useState(false);
  const [view, setView] = useState(null), [drawer, setDrawer] = useState(false), [co, setCo] = useState(false), [ok, setOk] = useState(null), [login, setLogin] = useState(false);
  const [coupon, setCoupon] = useState(null), [cpIn, setCpIn] = useState(''), [cpMsg, setCpMsg] = useState('');
  const [f, setF] = useState({ name: '', phone: '', addr: '', pay: 'COD' }), [coErr, setCoErr] = useState(''), [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const t = useCallback(k => I[lang][k] ?? k, [lang]);
  const pName = p => (lang === 'bn' && p.name_bn) ? p.name_bn : p.name;

  const load = useCallback(async () => {
    try { const [ps, ss, c] = await Promise.all([api.products(), api.settings(), api.publicCoupon()]); setP(ps); setS(ss); setCp(c); setErr(''); }
    catch (e) { setErr(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  // night -> day: scrolling the page scrubs the sky colour
  useEffect(() => {
    const root = document.documentElement, mix = gsap.utils.interpolate(['#1b1d45', '#6a6fb5', '#e8edf8']);
    const ink = gsap.utils.interpolate(['#eef1fb', '#4a2f22']);
    const paint = t => {
      root.style.setProperty('--sky', mix(t));
      root.style.setProperty('--ink', ink(gsap.utils.clamp(0, 1, (t - 0.55) / 0.2)));
      const st = document.querySelector('#shop .stars'); if (st) st.style.opacity = String(Math.max(0, 1 - t * 1.6));
    };
    paint(0);
    const ctx = gsap.context(() => {
      const p = { t: 0 };
      gsap.to(p, { t: 1, ease: 'none', onUpdate: () => paint(p.t), scrollTrigger: { trigger: '#shop', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      gsap.utils.toArray('#shop .sec-h, #shop .craft > div, #shop .step, #shop .icards > div, #shop .trust > div').forEach(el =>
        gsap.from(el, { y: 32, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' } }));
    });
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 800);
    return () => { clearTimeout(refresh); ctx.revert(); root.style.removeProperty('--sky'); root.style.removeProperty('--ink'); };
  }, [lang, P.length]);
  useEffect(() => { document.documentElement.lang = lang; document.body.classList.toggle('bn', lang === 'bn'); lset('sn_lang', lang); }, [lang]);
  useEffect(() => { const nm = S.shop_name || 'Sharee Niketan'; document.title = nm; document.getElementById('fav').href = S.logo_url || 'data:,'; }, [S.shop_name, S.logo_url]);
  useEffect(() => { lset('sn_cart', cart); }, [cart]); useEffect(() => { lset('sn_wl', wl); }, [wl]);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  useEffect(() => { if (hover) return; const i = setInterval(() => setSlide(s => (s + 1) % 2), 6000); return () => clearInterval(i); }, [hover]);

  const lines = useMemo(() => cart.map(c => ({ p: P.find(x => x.id === c.id), qty: c.qty })).filter(l => l.p), [cart, P]);
  const T = useMemo(() => {
    const sub = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
    const disc = coupon && sub >= (coupon.min_order || 0) ? Math.round(sub * coupon.percent / 100) : 0;
    const fd = Number(S.free_delivery_min) || 5000, fee = Number(S.delivery_fee) || 0;
    const del = sub - disc >= fd || !sub ? 0 : fee;
    return { sub, disc, del, total: sub - disc + del };
  }, [lines, coupon, S]);

  const mx = Math.max(0, ...P.map(discPct));
  const sp = P.filter(p => discPct(p) > 0).sort((a, b) => discPct(b) - discPct(a))[0] || P[0];
  const cats = ['all', ...new Set(P.map(p => p.category))];
  let list = P.filter(p => (cat === 'all' || p.category === cat) && (!q.trim() || (p.name + ' ' + (p.name_bn || '')).toLowerCase().includes(q.trim().toLowerCase())));
  if (sort === 'pl') list = [...list].sort((a, b) => a.price - b.price); else if (sort === 'ph') list = [...list].sort((a, b) => b.price - a.price);
  const groups = [...new Set(list.map(p => p.category))];
  const craft = P.find(p => p.category === 'saree') || P[0];
  const nm = S.shop_name || 'Sharee Niketan';
  const free = (lang === 'en' ? 'free over ' : 'ফ্রি ') + tk(S.free_delivery_min);
  const marq = [(lang === 'bn' ? (S.announcement_bn || 'শীতকালীন কালেকশন সেল চলছে') : S.announcement) || '', t('t1') + ' (' + free + ')', lang === 'bn' ? 'COD / বিকাশ / নগদ' : 'COD / bKash / Nagad'];
  const left = Math.max(0, new Date(S.sale_end || 0) - now), cd = [Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60];

  const toggleWl = id => setWl(w => w.includes(id) ? w.filter(x => x !== id) : [...w, id]);
  const add = id => {
    const p = P.find(x => x.id === id); if (!p || p.stock < 1) return;
    const it = cart.find(x => x.id === id);
    if (it) { if (it.qty >= p.stock) return toast(t('onlyLeft').replace('{n}', p.stock)); setCart(cart.map(c => c.id === id ? { ...c, qty: c.qty + 1 } : c)); } else setCart([...cart, { id, qty: 1 }]);
    api.track('cart', id); toast(pName(p) + ' +1');
  };
  const qty = (id, d) => setCart(cart.map(c => c.id === id ? { ...c, qty: Math.min(P.find(p => p.id === id)?.stock || 1, c.qty + d) } : c).filter(c => c.qty > 0));
  const open = p => { api.track('view', p.id); setView(p); };
  const applyCoupon = async () => {
    const code = cpIn.trim().toUpperCase(); if (!code) return;
    try { const c = await api.validateCoupon(code, T.sub); setCoupon(c); setCpMsg(''); toast('Coupon applied: ' + c.code); } catch (e) { setCoupon(null); setCpMsg(e.message); }
  };
  const place = async () => {
    if (!/^01\d{9}$/.test(f.phone.trim())) return setCoErr('Enter a valid phone: 01XXXXXXXXX');
    if (f.addr.trim().length < 5) return setCoErr('Enter your delivery address');
    setCoErr(''); setBusy(true);
    try {
      const r = await api.placeOrder({ customer_name: f.name.trim(), phone: f.phone.trim(), address: f.addr.trim(), payment: f.pay, coupon: T.disc ? coupon.code : null, items: lines.map(l => ({ id: l.p.id, qty: l.qty })) });
      const msg = `New order ${r.order_no}\n` + lines.map(l => `${l.qty}x ${l.p.name}`).join('\n') + `\nTotal: ${tk(r.total)}\nName: ${f.name}\nPhone: ${f.phone}\nAddress: ${f.addr}`;
      setOk({ no: r.order_no, wa: `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}` });
      setCart([]); setCoupon(null); setCo(false); load();
    } catch (e) { setCoErr(e.message); load(); }
    setBusy(false);
  };
  const go = (id) => e => { e.preventDefault(); setNavOpen(false); if (id === 'offers') setSlide(1); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };
  const row = marq.map((x, i) => <span key={i}>{x}</span>);

  return <div id="shop" key={lang} className="fx"><div className="stars" />
    <div className="marq"><div>{row}{row}{row}{row}</div></div>
    <header><div className="wrap hd">
      <a className="logo" href="#">{S.logo_url ? <img src={S.logo_url} alt="" /> : <i>S</i>}<span>{nm}</span></a>
      <nav className={navOpen ? 'open' : ''}>
        {[['home', 'home'], ['showcase', 'showcase'], ['offers', 'offers'], ['collection', 'collection'], ['how', 'how'], ['contact', 'contact']].map(([id, k]) => <a key={id} href={'#' + id} onClick={go(id)}>{t(k)}</a>)}
      </nav>
      <div className="right">
        <button className="pill" onClick={() => { setCat('all'); document.getElementById('collection').scrollIntoView({ behavior: 'smooth' }); toast(t('wishlist') + ': ' + wl.length); }}>{t('wishlist')} ({wl.length})</button>
        <button className="pill fill" onClick={() => setDrawer(true)}>{t('cart')}<span className="cartn bump" key={cart.reduce((s, c) => s + c.qty, 0)}>{cart.reduce((s, c) => s + c.qty, 0)}</span></button>
        <button className="pill" onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}>{lang === 'en' ? 'বাংলা' : 'English'}</button>
        <button className="burger" onClick={() => setNavOpen(!navOpen)} aria-label="Menu"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
      </div>
    </div></header>

    {err && <p className="err">Could not load the shop: {err}</p>}

    <section id="home" className="wrap" style={{ paddingTop: 0, paddingBottom: 0 }}>
      <div className="slides" id="offers" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        <div className={'slide' + (slide === 0 ? ' on' : '')}><div className="eos">
          <i className="dm" />
          <div className="brand">{nm.toUpperCase()}</div><div className="tag2">{t('brandTag')}</div>
          <div className="arches">{[0, 1, 2].map(i => { const p = P.length ? P[i % P.length] : null; return <div key={i} className={'a' + (i === 1 ? ' mid' : '')}><img alt="" src={S['hero_' + (i + 1)] || (p ? img(p) : ph('x', 'saree'))} /></div>; })}</div>
          <div className="kick">{t('eosKick')}</div><h1>{t('eosTitle')}</h1><p className="sub2">{t('eosSub')}</p>
          <div className="cta"><a href="#collection" className="b1" onClick={go('collection')}>{t('shopNow')}</a><a href="#offers" className="b2" onClick={e => { e.preventDefault(); setSlide(1); }}>{t('viewOffers')}</a></div>
          <div className="es"><div><b>{P.length}</b><small>{t('products')}</small></div><div><b>{mx}%</b><small>{t('maxDisc')}</small></div><div><b>64</b><small>{t('districts')}</small></div></div>
        </div></div>
        <div className={'slide' + (slide === 1 ? ' on' : '')}><div className="sale"><div className="sale-in">
          <div>
            <div className="k2">{t('winterSale')}</div><div className="upto">UP TO</div>
            <div className="big"><span>{mx || 10}</span><small>%</small></div><div className="off">OFF</div><div className="sl">SALE</div>
            <p className="ssub">{t('saleSub')}</p>
            <div className="cd">{left ? [[0, 'days'], [1, 'hours'], [2, 'min'], [3, 'sec']].map(([i, k]) => <div key={k}><b>{String(cd[i]).padStart(2, '0')}</b><small>{t(k)}</small></div>) : <b>{t('ended')}</b>}</div>
            <div className="cprow">{cp && <span className="coupon">{t('couponLine').replace('{c}', cp.code).replace('{p}', cp.percent)}</span>}<a href="#collection" className="btn" onClick={go('collection')}>{t('shopSale')}</a></div>
          </div>
          <div className="arch2"><img alt="" src={S.hero_sale || (sp ? img(sp) : ph('x', 'bangle'))} /></div>
        </div></div></div>
      </div>
      <div className="sdots"><button onClick={() => setSlide((slide + 1) % 2)} aria-label="Previous">&#8249;</button><i className={'dt' + (slide === 0 ? ' on' : '')} onClick={() => setSlide(0)} /><i className={'dt' + (slide === 1 ? ' on' : '')} onClick={() => setSlide(1)} /><button onClick={() => setSlide((slide + 1) % 2)} aria-label="Next">&#8250;</button></div>
      <div className="trust">
        <div><span className="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg></span><p><b>{t('t1')}</b><span style={{ fontSize: 12, color: 'var(--mute)' }}>{(lang === 'en' ? 'Free over ' : 'ফ্রি ') + tk(S.free_delivery_min)}</span></p></div>
        <div><span className="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 15h3" /></svg></span><p><b>{t('t2')}</b><span style={{ fontSize: 12, color: 'var(--mute)' }}>{t('t2s')}</span></p></div>
        <div><span className="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l2.2 5.6L20 10l-4.4 3.8L17 20l-5-3-5 3 1.4-6.2L4 10l5.8-1.4z" /></svg></span><p><b>{t('t3')}</b><span style={{ fontSize: 12, color: 'var(--mute)' }}>{t('t3s')}</span></p></div>
        <div><span className="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5L16 9.5" /></svg></span><p><b>{t('t4')}</b><span style={{ fontSize: 12, color: 'var(--mute)' }}>{t('t4s')}</span></p></div>
      </div>
    </section>

    <section className="wrap" id="collection">
      <div className="sec-h"><h2>{t('collectionH')}</h2>
        <div className="tools"><input placeholder={t('search')} value={q} onChange={e => setQ(e.target.value)} />
          <select value={sort} onChange={e => setSort(e.target.value)}><option value="new">{t('nw')}</option><option value="pl">{t('pl')}</option><option value="ph">{t('ph')}</option></select></div></div>
      <div className="chips">{cats.map(c => <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>{c === 'all' ? t('all') : catName(c, lang)}</button>)}</div>
      {!list.length ? <p>{t('noItems')}</p> : groups.map(g => <div key={g}>
        <h3 className="serif">{catName(g, lang)}</h3>
        <div className="grid">{list.filter(p => p.category === g).map(p => {
          const d = discPct(p), low = p.stock > 0 && p.stock <= 3;
          return <div className="card" key={p.id}><div className="im" onClick={() => open(p)}><img src={img(p)} loading="lazy" alt={p.name} />
            <div className="tags">{d ? <span className="tag">{d}% {t('off')}</span> : null}{p.is_new && <span className="tag new">{t('new')}</span>}{p.is_trending && <span className="tag tr">{t('trending')}</span>}</div>
            <button className="wl" onClick={e => { e.stopPropagation(); toggleWl(p.id); }}>{wl.includes(p.id) ? t('inWl') : t('addWl')}</button></div>
            <div className="bd"><h3>{pName(p)}</h3><p>{p.description}</p>{low && <span className="low">{t('onlyLeft').replace('{n}', p.stock)}</span>}
              <div className="pr">{tk(p.price)}{d ? <s>{tk(p.old_price)}</s> : null}</div>
              <button className="btn" disabled={p.stock < 1} onClick={() => add(p.id)}>{p.stock < 1 ? t('soldout') : t('add')}</button></div></div>;
        })}</div></div>)}
    </section>

    <section className="wrap craft" id="showcase">
      <div className="big"><img alt="" src={craft ? img(craft) : ph('x', 'saree')} /></div>
      <div><div className="script2">{t('madeLove')}</div><h2>{t('craftH')}</h2>
        <p>{craft ? pName(craft) : ''}</p>
        <p>{t('craftTxt')}</p><a href="#collection" className="btn" onClick={go('collection')}>{t('viewMore')}</a></div>
    </section>

    <section className="how" id="how"><div className="wrap"><h2>{t('howH')}</h2>
      <div className="steps">{[1, 2, 3, 4].map(n => <div className="step" key={n}><i>{n}</i><b>{t('s' + n)}</b><p>{t('s' + n + 't')}</p></div>)}</div></div></section>

    <section className="info" id="info"><div className="wrap"><h2>{t('infoH')}</h2>
      <div className="icards">
        <div><b>{t('i1')}</b><p>{lang === 'en' ? `Delivery fee ${tk(S.delivery_fee)}. Free delivery on orders over ${tk(S.free_delivery_min)}.` : `ডেলিভারি চার্জ ${tk(S.delivery_fee)}। ${tk(S.free_delivery_min)}-এর বেশি অর্ডারে ডেলিভারি ফ্রি।`}</p></div>
        <div><b>{t('i2')}</b><p>{t('i2t')}</p></div><div><b>{t('i3')}</b><p>{t('i3t')}</p></div><div><b>{t('i4')}</b><p>WhatsApp: +{S.whatsapp}</p></div>
      </div></div></section>

    <a className="wafloat" href={'https://wa.me/' + (S.whatsapp || '')} target="_blank" rel="noreferrer" aria-label="WhatsApp"><img src="/images/whatsapp.png" alt="WhatsApp" /></a>

    <footer id="contact"><div className="wrap">
      <div className="cols">
        <div><h4>{nm}</h4><p>{t('footTxt')}</p><br /><a href={'https://wa.me/' + (S.whatsapp || '')} target="_blank" rel="noreferrer">WhatsApp: +{S.whatsapp}</a>
          <button className="admlink" onClick={() => setLogin(true)}>Admin Login</button></div>
        <div><h4>{t('shop')}</h4><a href="#collection" onClick={go('collection')}>{t('allProducts')}</a><a href="#offers" onClick={go('offers')}>{t('offers')}</a></div>
        <div><h4>{t('help')}</h4><a href="#how" onClick={go('how')}>{t('how')}</a><a href="#contact" onClick={go('contact')}>{t('contact')}</a></div>
      </div>
      <div className="copy">© {new Date().getFullYear()} {nm}. All rights reserved.</div>
    </div></footer>

    {/* product modal */}
    <div className={'ov' + (view ? ' on' : '')} onClick={e => e.target === e.currentTarget && setView(null)}><div className="modal"><button className="x" onClick={() => setView(null)}>×</button>
      {view && (() => { const p = P.find(x => x.id === view.id) || view, d = discPct(p); return <div className="pm"><div className="im"><img src={img(p)} alt="" /></div><div>
        {d ? <><span className="tag">{d}% {t('off')}</span> </> : null}{p.is_new && <span className="tag new">{t('new')}</span>}
        <h2>{pName(p)}</h2><div className="pr">{tk(p.price)}{d ? <s>{tk(p.old_price)}</s> : null}</div>
        <p>{p.description}</p><p><b>{p.stock > 0 ? t('inStock') + ' (' + p.stock + ')' : t('soldout')}</b></p>
        <div className="btns"><button className="btn" disabled={p.stock < 1} onClick={() => add(p.id)}>{t('add')}</button><button className="btn ghost" onClick={() => toggleWl(p.id)}>{wl.includes(p.id) ? t('inWl') : t('addWl')}</button>
          <a className="btn wa" target="_blank" rel="noreferrer" href={`https://wa.me/${S.whatsapp}?text=${encodeURIComponent('Hello, I am interested in: ' + p.name + ' (' + tk(p.price) + ')')}`}><img className="wai" src="/images/whatsapp.png" alt="" />{t('ask')}</a></div></div></div>; })()}
    </div></div>

    {/* cart */}
    <div className={'drawer' + (drawer ? ' on' : '')}><div className="h"><h3 className="serif">{t('yourCart')}</h3><button className="x" onClick={() => setDrawer(false)}>×</button></div>
      <div className="b">{lines.length ? lines.map(l => <div className="ci" key={l.p.id}><img src={img(l.p)} alt="" /><div><b>{pName(l.p)}</b><br /><span className="pr">{tk(l.p.price)}</span>
        <div className="qty"><button onClick={() => qty(l.p.id, -1)}>−</button><b>{l.qty}</b><button onClick={() => qty(l.p.id, 1)}>+</button></div></div>
        <button className="x0" onClick={() => setCart(cart.filter(c => c.id !== l.p.id))}>×</button></div>) : <p>{t('empty')}</p>}</div>
      {lines.length > 0 && <div className="f"><div className="row"><span>{t('subtotal')}</span><b>{tk(T.sub)}</b></div><div className="row"><span>{t('delivery')}</span><b>{T.del ? tk(T.del) : t('free')}</b></div>
        <button className="btn" style={{ width: '100%' }} onClick={() => { setDrawer(false); setCo(true); }}>{t('checkout')}</button></div>}
    </div>

    {/* checkout */}
    <div className={'ov' + (co ? ' on' : '')}><div className="modal s"><button className="x" onClick={() => setCo(false)}>×</button>
      <h3 className="serif">{t('checkout')}</h3>
      <div>{lines.map(l => <div className="row" key={l.p.id}><span>{l.qty}× {pName(l.p)}</span><span>{tk(l.p.price * l.qty)}</span></div>)}
        {T.disc > 0 && <div className="row"><span>{t('discount')} ({coupon.code})</span><span>−{tk(T.disc)}</span></div>}
        <div className="row"><span>{t('delivery')}</span><span>{T.del ? tk(T.del) : t('free')}</span></div><div className="row t"><span>{t('total')}</span><span>{tk(T.total)}</span></div></div>
      <div className="cprow"><input placeholder="COUPON CODE" value={cpIn} onChange={e => setCpIn(e.target.value)} /><button className="btn sm" data-manual data-state={coupon ? 'ok' : undefined} onClick={applyCoupon}>{t('apply')}</button></div>
      <div className="err">{cpMsg}</div>
      <div className="f2"><input placeholder={t('name')} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /><input placeholder={t('phone')} value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} />
        <textarea rows="2" placeholder={t('address')} value={f.addr} onChange={e => setF({ ...f, addr: e.target.value })} />
        <select value={f.pay} onChange={e => setF({ ...f, pay: e.target.value })}><option value="COD">Cash on Delivery</option><option value="bKash">bKash</option><option value="Nagad">Nagad</option></select></div>
      <div className="err">{coErr}</div>
      <button className="btn" data-manual style={{ width: '100%' }} disabled={busy} onClick={place}>{t('confirm')}</button>
    </div></div>

    {/* success */}
    <div className={'ov' + (ok ? ' on' : '')}><div className="modal s" style={{ textAlign: 'center' }}><button className="x" onClick={() => setOk(null)}>×</button>
      <svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="var(--magenta)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.5" /></svg>
      <h3 className="serif">{t('thanks')}</h3><p style={{ margin: '8px 0' }}>Order: <b>{ok?.no}</b></p><p style={{ color: 'var(--mute)' }}>{t('okTxt')}</p><br />
      <a className="btn wa" href={ok?.wa} target="_blank" rel="noreferrer"><img className="wai" src="/images/whatsapp.png" alt="" /><span>{t('sendWa')}</span></a>
      <button className="btn ghost" style={{ width: '100%' }} onClick={() => setOk(null)}>{t('close')}</button></div></div>

    {login && <LoginModal onClose={() => setLogin(false)} />}
  </div>;
}

function LoginModal({ onClose }) {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const go = async () => { setBusy(true); setErr(''); try { await api.login(email, pw); location.hash = '#/admin'; onClose(); } catch (e) { setErr(e.message); } setBusy(false); };
  return <div className="ov on"><div className="modal s"><button className="x" onClick={onClose}>×</button>
    <h3 className="serif">Admin Login</h3>
    <form className="f2" onSubmit={e => { e.preventDefault(); go(); }}><input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /><input type="password" placeholder="Password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" />
      <div className="err">{err}</div><button className="btn" data-manual data-state={busy ? 'ok' : undefined} style={{ width: '100%' }} disabled={busy}>Login</button></form>
  </div></div>;
}
