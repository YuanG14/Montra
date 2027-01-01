// Runs before the page is drawn: sends old links such as /#/overview to the app, and sets the saved theme so dark mode never flashes light.
if (!location.pathname.startsWith('/app/') && (location.pathname === '/app' || (location.hash.startsWith('#/') && location.hash !== '#/home'))) location.replace('/app/' + location.search + location.hash);
{
  let theme;
  try { theme = JSON.parse(localStorage.getItem('subtrack.v1')).settings.theme; } catch { /* nothing saved, or unreadable */ }
  if (theme !== 'light' && theme !== 'dark') theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#10172E' : '#D6E4F2';
}
