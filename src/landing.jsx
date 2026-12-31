import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LandingPage from './LandingPage.jsx';
import { BackToTop } from './components.jsx';
import { store } from './lib/store.js';
import { useTheme } from './theme.js';
import './styles.css';
import './landing.css';

// The marketing page. It reads the theme saved in the app and never writes anything.
function Landing() {
  const [theme, setTheme] = useState();
  useEffect(() => { store.settings().then(s => setTheme(s.theme), () => {}); }, []);
  useTheme(theme);
  return <><LandingPage /><BackToTop after=".showcase" /></>;
}

createRoot(document.getElementById('root')).render(<Landing />);
