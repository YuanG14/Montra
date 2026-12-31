// Card backgrounds: hand-picked shades for some brand colours, otherwise the
// subscription's own colour darkened until white text is comfortable to read on it.
const SHADES = { '#E50914': '#B20710', '#1DB954': '#137A38', '#E62117': '#C4211B', '#3693F5': '#1668C7', '#113CCF': '#1437A5', '#7D2AE8': '#641FBF' };
export const cardColor = hex => {
  if (SHADES[hex.toUpperCase()]) return SHADES[hex.toUpperCase()];
  const n = parseInt(hex.slice(1), 16);
  let rgb = [n >> 16, (n >> 8) & 255, n & 255];
  const light = () => rgb.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  while (1.05 / (light() + .05) < 5.6) rgb = rgb.map(v => v * .95);
  return `rgb(${rgb.map(Math.round).join(' ')})`;
};
