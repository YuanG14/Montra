# Montra handoff

Written 2026-12-30. Project root: `C:\Users\Yuan Benedict Chavez\Documents\Git Personal Projects\Montra`

## 1. Goal

A subscription tracking website where users can view all their subscriptions in one place. It should feel creative and professional at the same time. The leather wallet on the Overview page is the signature feature.

## 2. Where we are now

The wallet, savings simulator, leather look, new card design and logos are all built and working.

- Audit findings 1 to 5 are fixed, each with a test, and checked in the browser on desktop in dark mode. 37 of 37 tests pass and the production build succeeds.
- Checked in the browser at desktop and phone sizes. The wallet and the new card design were also checked in dark mode at both sizes.
- Branch: `main`. Everything up to `fd83523` is committed and pushed, including the Insights dark colours and the audit file. **Not committed:** the fixes for findings 1 to 5 and this update. Do not commit or push without the user's go-ahead.
- **Redesign waiting for a choice.** The user said the main pages look like an app, not a website, and asked for three variations to choose from. They are in a private artifact: https://claude.ai/artifact/684F98iVRFPWJeCZob2NjF (slug `2979e614-8948-4c2e-81a1-b86f22c9950e`, made from the Design type, files under `project/`). No app code has been changed for this.

## 3. Files being worked on

| File | What it holds |
|---|---|
| `src/Wallet.jsx` | The wallet: `layout()` geometry, `delay()` stagger, `cardColor()` shades, `useRolling()` number animation, `SimulatorBar`, `Wallet` |
| `src/styles.css` | Wallet styles are the last block, starting at the comment "Wallet on the Overview page" |
| `src/lib/insights.js` | `simulateYearly(subs, offIds)`, the simulator maths |
| `tests/savings-simulator.test.js` | Tests for that maths |
| `tests/audit-fixes.test.js` | Tests for audit findings 1 to 5 |
| `src/lib/store.js` | Saved data, the damaged-data copy, and `attempt()` for failed saves |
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
10. **Audit findings 1 to 5:**
    - Unreadable saved data is copied to `subtrack.v1.damaged` (then `-2`, `-3`) before anything overwrites it, and a notice tells the user. If the copy cannot be made, saving is refused.
    - Failed saves show a message on the page, or inside the open dialog, which stays open with what was typed. All changes in `src/App.jsx` go through `change()`.
    - Yearly figures use `yearly()` in `src/lib/utils.js` and round only at the end. One older test expected the wrong total (8199.96) and now expects 8200.
    - `onTrial()` decides whether a trial is still running: it ends after its saved date. Editing an ended trial opens with the box unticked.
    - The calendar grid uses `renewalsInGrid()`, so days of the months either side show their renewals.

## 5. What failed

No change made so far has failed. Things that cost time:

- Python is not installed. Use Node for scripted edits.
- Source files can have CRLF line endings, so normalise them before matching text in a script.
- Port 5173 was taken, so the preview ran on 5174. Use the address the preview tool reports.
- When testing by script, wait about 300 ms after clicking "Simulate savings" before clicking a card; otherwise the click lands before the mode is on.
- The user may click in the preview tab during tests, which looks like a bug. Use a separate tab.
- The first Netflix logo had a black square and the first HBO Max logo was the old "max" one. Both were replaced.

## 6. What comes next

1. Ask which redesign the user wants: A, B, C or a mix. **Build nothing until they choose.** Then read the chosen artboard and plan how Overview, All subscriptions, Calendar, Insights and the Cancel guide move to it.
2. Ask whether to commit the fixes for findings 1 to 5, ideally before the redesign starts.
3. Ask which of findings 6 to 19 in `anti-slop/audit-001-2026-12-30.md` to fix. **Do not fix any number the user has not approved.** Recommended next: 6 to 12 (readability and phone use).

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

**Proposed redesigns (not approved yet).** All three drop the floating pill navigation and the grid of cards, and use full-width sections, one long page, and a footer.

- **A, "The page is the wallet"** (`Main.dc.html`): teal `#17444A`, tan leather, Bricolage Grotesque. Cards stick out of a full-width leather pocket; picking one changes the name on the leather and the cancel steps.
- **B, "Sized by cost"** (`Stripes.dc.html`): white, black and purple `#4B2BD0`, Archivo. Each subscription is a full-width stripe whose height matches its price. Switching one off lowers the yearly total. No wallet.
- **C, "The desk diary"** (`Diary.dc.html`): pale blue `#D6E4F2`, navy `#1A2550`, Besley. The month is the main feature and the wallet has its own section.
- Dark mode is not designed for any of them yet, and the app needs it.

## 9. Security

- No server, accounts or bank connections. All data stays in the user's browser, and clearing site data erases it.
- No passwords, API keys or tokens exist in the project. Keep them out of the code and this file.
- Logos are local files shown through `<img>`. Check any new SVG for scripts or outside links before adding it.
- Cancel links that users paste go through `safeUrl` in `src/lib/cancel.js`. Keep using it for links.
- Logos are trademarks of their owners; check brand rules before a public launch.
- Accounts or sync would need proper sign-in, encrypted connections and per-user access checks, planned before building.
