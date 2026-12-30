# Montra handoff

Written 2026-12-30. Project root: `C:\Users\Yuan Benedict Chavez\Documents\Git Personal Projects\Montra`

## 1. Goal

A subscription tracking website where users can view all their subscriptions in one place. It should feel creative and professional at the same time. The leather wallet on the Overview page is the signature feature.

## 2. Where we are now

The wallet, savings simulator, leather look, new card design and logos are all built and working.

- 28 of 28 tests pass and the production build succeeds.
- Checked in the browser at desktop and phone sizes. The wallet and the new card design were also checked in dark mode at both sizes.
- Branch: `main`. Committed: the wallet (`b0f8823`), the savings simulator (`d71e8b2`), and the leather look, new cards and logos (`9ac7cc9`). The logo credit and dark-mode button contrast are in `7002fa5`. Not committed yet: the Insights dark colours (`src/styles.css`) and this file.
- Everything up to `7002fa5` is pushed. Do not commit or push without the user's go-ahead.

## 3. Files being worked on

| File | What it holds |
|---|---|
| `src/Wallet.jsx` | The wallet: `layout()` geometry, `delay()` stagger, `cardColor()` shades, `useRolling()` number animation, `SimulatorBar`, `Wallet` |
| `src/styles.css` | Wallet styles are the last block, starting at the comment "Wallet on the Overview page" |
| `src/lib/insights.js` | `simulateYearly(subs, offIds)`, the simulator maths |
| `tests/savings-simulator.test.js` | Tests for that maths |
| `src/pages.jsx` | `Overview` shows `<Wallet>`; `Cards` is the "All subscriptions" page |
| `src/App.jsx` | Routes and navigation |
| `src/components.jsx` | `Tile` loads `/logos/<slug>.svg` and falls back to the first letter |
| `public/logos/` | 18 service logos, plus a README with naming rules and sources |
| `.claude/launch.json` | Preview server config, named `montra` |

## 4. What changed

1. **Navigation:** the Cards tab was removed at the user's request. The page still exists at `#/cards`, reached through "Manage all" on the wallet. It is the only place to search, filter or see cancelled subscriptions.
2. **Wallet:** three animations were shown (Fan, Stack, Deal). The user chose **Deal**; the other two and the preview switch were deleted. It replaced the "Your subscriptions" grid on Overview.
3. **Savings simulator:** "Simulate savings" appears when the wallet is open. Clicking cards switches them off and the yearly total counts down. The user's rule was "nothing else changes", so it never saves anything or alters other totals.
4. **Leather look:** matches a picture the user supplied: tan leather, cream stitching, pressed-in M, dark "Open wallet" button, and teal and cream cards peeking out.
5. **Cards:** match a second picture: white logo circle, name, large price, renewal date at bottom right, faint ring, deep brand colours. The category was dropped because the picture has none.
6. **Logos:** added for all 18 services in `src/lib/data.js`. They also appear on other pages such as the Cancel guide.
7. **Logo credit:** the HBO Max credit (selfh.st/icons, CC BY 4.0) is shown at the bottom of the Cancel guide. Keep it while that logo is used.
8. **Dark-mode contrast:** the dark accent (`#A18AFF`) is light, so anything filled with it uses dark text `#17141F` (buttons, logo M, today on the calendar, the Insights switch). Contrast is 6.6:1.
9. **Insights in dark mode:** the period switch, bars, ranking numbers and Billing frequency note now have dark colours. All text on that page passes 4.5:1 in dark mode.

## 5. What failed

No change made so far has failed, but the audit found existing bugs (see section 6). Things that cost time:

- Python is not installed. Use Node for scripted edits.
- Source files can have CRLF line endings, so normalise them before matching text in a script.
- Port 5173 was taken, so the preview ran on 5174. Use the address the preview tool reports.
- When testing by script, wait about 300 ms after clicking "Simulate savings" before clicking a card; otherwise the click lands before the mode is on.
- The user may click in the preview tab during tests, which looks like a bug. Use a separate tab.
- The first Netflix logo had a black square and the first HBO Max logo was the old "max" one. Both were replaced.

## 6. What comes next

1. The user asked for their skills to be run on the project. The result is `anti-slop/audit-001-2026-12-30.md`: 19 numbered findings, nothing fixed yet. Read it, then ask which numbers to fix. **Do not fix any number the user has not approved.** Recommended first: 1 to 5 (saved data, yearly totals, trials, calendar), then 6 to 12 (readability and phone use).
2. Ask whether to commit the Insights dark colours, this file and the audit file.
3. Findings 1, 3, 4 and 5 are real bugs, reproduced against the code. Add a test with each fix.

Ideas suggested to the user but **not approved**; ask before building any:

- Download and restore a backup file, since data lives in one browser
- Put the working wallet on the landing page
- Accounts, sync and email reminders (needs a server)
- Card states: due ribbon, trial countdown, a cancelled card cut in half
- Card backs with details, price increase history, shared plans, a "still using this?" check-in, a year-end recap

## 7. Architecture

- React 18 and Vite 5, plain CSS, no other runtime libraries. `npm run dev`, `npm test`, `npm run build`.
- Hash routes in `src/App.jsx`: `#/home` (landing), `#/overview`, `#/cards`, `#/guide`, `#/calendar`, `#/insights`.
- `src/lib/store.js` is the only data layer. It is async on purpose so a backend can replace it later. Data is in localStorage under `subtrack.v1`; do not rename that key.
- Wallet: `layout()` works out every position from the available width, inline styles apply them, and CSS transitions do the motion. Closed, open and resized states all go through it.
- CSV import code remains in `src/lib/import` and `src/pages/ImportPage.jsx`, but the feature was removed on purpose and is not linked. Do not bring it back unasked.
- The root `js/` and `css/` folders are an older version of the app; the live code is in `src/`.

## 8. Design

- The wallet is the creative centre; everything around it stays calm and precise.
- Purple (`--ac`) is the app's accent colour. The wallet is tan leather and the card backs are teal.
- Card text is always white. Six brands have hand-picked shades in `SHADES`; other colours are darkened until white text has at least 5.6:1 contrast.
- Card sizes scale from the `--cw` variable. Three per row on wide screens, two on phones, where the renewal date moves under the price.
- Paused cards are muted and not counted. Cancelled ones are not in the wallet.
- Keep these working: light and dark mode, reduced motion, keyboard use, and Escape (leaves the simulator, then clears the selection, then closes the wallet).

## 9. Security

- No server, accounts or bank connections. All data stays in the user's browser, and clearing site data erases it.
- No passwords, API keys or tokens exist in the project. Keep them out of the code and this file.
- Logos are local files shown through `<img>`. Check any new SVG for scripts or outside links before adding it.
- Cancel links that users paste go through `safeUrl` in `src/lib/cancel.js`. Keep using it for links.
- Logos are trademarks of their owners; check brand rules before a public launch.
- Accounts or sync would need proper sign-in, encrypted connections and per-user access checks, planned before building.
