import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LandingPage from './LandingPage.jsx';
import { BackToTop, ThemeButton } from './components.jsx';
import { attempt, store } from './lib/store.js';
import { useTheme } from './theme.js';
import './styles.css';
import './landing.css';

// The marketing page. The theme is the only thing it saves, and the app uses the same one.
// Unreadable saved data is left alone, so the app can still warn about it.
function Landing() {
  const [theme, setTheme] = useState();
  useEffect(() => { store.settings().then(s => setTheme(s.theme), () => {}); }, []);
  useTheme(theme);
  const save = async next => {
    await attempt(async () => { if (await store.damaged() === null) await store.setSettings({ theme: next }); });
    setTheme(next);
    return true;
  };
  return <><LandingPage themeButton={<ThemeButton theme={theme} save={save} />} /><BackToTop after=".showcase" /></>;
}

createRoot(document.getElementById('root')).render(<Landing />);
