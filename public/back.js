// The Back button on the privacy and terms pages returns to where the visitor was in Montra. Opened directly, it goes to the home page.
document.getElementById('back').addEventListener('click', e => {
  if (history.length > 1 && document.referrer.startsWith(location.origin + '/')) { e.preventDefault(); history.back(); }
});
