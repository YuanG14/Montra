import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const css = read('src/styles.css'), landingCss = read('src/landing.css');
const tokens = selector => {
  const start = css.indexOf(selector + '{');
  return Object.fromEntries([...css.slice(start, css.indexOf('}', start)).matchAll(/--([\w-]+):(#[0-9A-F]{6})/gi)].map(m => [m[1], m[2]]));
};
const light = tokens(':root'), themes = { light, dark: { ...light, ...tokens(':root[data-theme="dark"]') } };
const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + .05) / (lo + .05); };

const TEXT = [['tx', 'bg'], ['tx', 'card'], ['tx', 'acs'], ['mu', 'bg'], ['mu', 'card'], ['out', 'card'], ['on-ac', 'ac'], ['on-pick', 'pick'], ['on-band', 'band'], ['band-mu', 'band'],
  ['bad', 'bg'], ['bad', 'card'], ['bad', 'bad-bg'], ['bad', 'acs'], ['amb', 'amb-bg'], ['good', 'good-bg'], ['good', 'card']];
const EDGES = [['focus', 'bg'], ['focus', 'card'], ['focus', 'pick'], ['mu', 'card']];

for (const [name, t] of Object.entries(themes)) {
  test(`${name} mode text reaches 4.5:1, outlines and field borders 3:1`, () => {
    for (const [min, pairs] of [[4.5, TEXT], [3, EDGES]]) for (const [a, b] of pairs) {
      assert.ok(t[a] && t[b], `missing colour ${a} or ${b}`);
      assert.ok(contrast(t[a], t[b]) >= min, `${a} on ${b} is ${contrast(t[a], t[b]).toFixed(2)}:1`);
    }
  });
}

test('buttons and fields are at least 44px high, and fields use 16px text', () => {
  assert.match(css, /\n\.btn\{[^}]*min-height:44px/);
  assert.match(css, /\ninput,select\{[^}]*min-height:44px[^}]*font-size:16px/);
});

test('reduced motion turns off every transition and animation', () => {
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{\*,\*::before,\*::after\{transition:none!important;animation:none!important\}\}/);
});

test('fonts are served from the project, not from another site', () => {
  assert.doesNotMatch(css + landingCss + read('index.html') + read('app/index.html'), /fonts\.(googleapis|gstatic)/);
});

test('the landing page and the app are separate pages', () => {
  assert.match(read('index.html'), /src="\/src\/landing\.jsx"/);
  assert.match(read('app/index.html'), /src="\/src\/main\.jsx"/);
  assert.doesNotMatch(read('src/App.jsx') + read('src/main.jsx'), /LandingPage|landing\.css/);
  assert.match(read('vite.config.js'), /landing: 'index\.html', app: 'app\/index\.html'/);
});

test('landing page motion never loops', () => {
  assert.doesNotMatch(landingCss, /infinite/);
});

test('every page sets the saved theme before it is drawn', () => {
  for (const page of ['index.html', 'app/index.html', '404.html', 'privacy/index.html', 'terms/index.html']) assert.match(read(page), /<meta name="theme-color"[\s\S]*<script src="\/start\.js"><\/script>\s*<\/head>/, page);
  for (const file of ['public/start.js', 'src/theme.js']) for (const t of Object.values(themes)) assert.ok(read(file).includes(t['--bg'] || t.bg), file);
});
