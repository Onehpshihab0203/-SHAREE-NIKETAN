import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { useHash, Toast } from './util.jsx';
import Shop from './Shop.jsx';
import Admin from './Admin.jsx';

function App() {
  const hash = useHash(), isAdmin = hash.startsWith('#/admin');
  React.useEffect(() => { document.body.classList.toggle('isadmin', isAdmin); }, [isAdmin]);
  return <>{isAdmin ? <Admin /> : <Shop />}<Toast /></>;
}
createRoot(document.getElementById('root')).render(<App />);
