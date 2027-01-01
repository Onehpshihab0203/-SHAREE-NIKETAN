import React from 'react';
import { createRoot } from 'react-dom/client';
import './tokens.css';
import './shop.css';
import './admin.css';
import { useHash, Toast } from './util.jsx';
import Shop from './Shop.jsx';
import Admin from './Admin.jsx';

function Loader({ gone }) {
  return <div className={'loader' + (gone ? ' off' : '')}><div><img src="/images/logo.png" alt="" /><p>SHAREE NIKETAN</p><div className="bar"><i /></div></div></div>;
}
function App() {
  const [gone, setGone] = React.useState(false);
  React.useEffect(() => { const t = setTimeout(() => setGone(true), 1400); return () => clearTimeout(t); }, []);
  const hash = useHash(), isAdmin = hash.startsWith('#/admin');
  React.useEffect(() => { document.body.classList.toggle('isadmin', isAdmin); }, [isAdmin]);
  return <>{isAdmin ? <Admin /> : <Shop />}<Toast /><Loader gone={gone} /></>;
}
// every button: brief success state after a click (unless a component drives it with data-manual)
document.addEventListener('click', e => {
  const b = e.target.closest?.('button,.btn,.b1,.b2'); if (!b || b.disabled || b.hasAttribute('data-manual')) return;
  b.setAttribute('data-state', 'ok'); clearTimeout(b._ok); b._ok = setTimeout(() => b.removeAttribute('data-state'), 1200);
});
createRoot(document.getElementById('root')).render(<App />);
