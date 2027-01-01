import { useEffect } from 'react';

// Keeps the page on the chosen theme ('light', 'dark' or 'system') and follows the device while it is 'system'.
// Until settings have loaded there is no preference, and the theme set by public/start.js stays.
export function useTheme(preference) {
  useEffect(() => {
    if (!preference) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const theme = preference === 'dark' || (preference === 'system' && media.matches) ? 'dark' : 'light';
      document.documentElement.dataset.theme = theme;
      document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#10172E' : '#D6E4F2';
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [preference]);
}
