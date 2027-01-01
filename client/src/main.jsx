import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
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
createRoot(document.getElementById('root')).render(<App />);
