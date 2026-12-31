import { useEffect } from 'react';

// Puts the chosen theme ('light', 'dark' or 'system') on the page and follows the device while it is 'system'.
export function useTheme(preference = 'system') {
  useEffect(() => {
    const root = document.documentElement, media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const theme = preference === 'dark' || (preference === 'system' && media.matches) ? 'dark' : 'light';
      root.dataset.theme = theme;
      root.style.colorScheme = theme;
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [preference]);
}
