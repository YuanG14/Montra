# Montra handoff

Updated 2026-12-31. Project root: `C:\Users\Yuan Benedict Chavez\Documents\Git Personal Projects\Montra`

## 1. Goal

A subscription tracking website where users can view all their subscriptions in one place. It should feel creative and professional at the same time. The leather wallet on the Overview page is the signature feature.

## 2. Where we are now

The user chose **design C, "the desk diary"**, and approved the plan with audit findings **6 to 13, 15 and 18** included. Findings 14, 16, 17 and 19 are **not approved**.

- **Built:** the base (colours for both modes, project-hosted Besley font, header, footer) and Overview with the month, spending band, wallet and cancel steps.
- **Paused here for the user to review Overview**, as the plan promised, before the other pages are converted.
- 41 of 41 tests pass and the production build succeeds. Overview was checked in the browser: desktop in light and dark; at phone size the month in light and the wallet in dark. No sideways scroll and one `h1` on every app page at 375px.
- Not checked yet: full keyboard run, reduced motion in the browser, dialogs in the new look, the landing page, empty and paused states, real phones.
- Branch `main`. Findings 1 to 5 are committed and pushed (`015d1ed`). **All redesign work is uncommitted.** Do not commit or push without the user's go-ahead.
- Spending (Insights), All subscriptions, Cancel guide and the dialogs already use the new colours and font, but still have the old box layouts. The landing page has its old layout with the new font.

## 3. Files being worked on

| File | What it holds |
|---|---|
| `src/styles.css` | Rewritten. Colour tokens for both modes at the top, then header, month, band, cancel steps, lists, Spending, dialogs, phone rules. The wallet block near the end is the old one with small changes |
| `src/landing.css` | The old landing styles, moved out unchanged. Replace in the landing step |
| `src/fonts/` | Besley files and their open licence (`OFL.txt`) |
| `src/Month.jsx` | The month: name, sentence, date grid, the selected day's page, "Coming up" |
| `src/lib/month.js` | `monthSummary()`, `count()`, `longDay()` |
| `src/pages.jsx` | `Overview`, `Spending` (the band), `Leaving` (cancel steps), `Cards`, `GuidePage` |
| `src/InsightsPage.jsx` | The Spending page, still to be converted |
| `src/App.jsx` | Routes, header, footer, `goTo()` scrolling |
| `src/Dialogs.jsx` | All dialogs. Reminder timing now also lives in the reminders dialog |
| `src/Wallet.jsx` | The wallet. Only its heading changed |
| `tests/design.test.js` | Contrast of every colour pair in both modes, 44px targets, 16px fields, reduced motion, no outside fonts |
| `tests/month-summary.test.js` | Tests for the month sentence |

`src/CalendarPage.jsx` was deleted: the month on Overview replaced it.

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
11. **Redesign C, first part:** see section 2. The calendar merged into Overview (`#/calendar` still works), `#/wallet` scrolls to the wallet, the brand link now goes to Overview, and "About Montra" in the footer opens the landing page. The stat boxes, budget ring and reminder panel left Overview.
12. **Seven old tests replaced:** they matched exact text in the old stylesheet, such as "Phase 11" comments. `tests/design.test.js` checks the real qualities instead.

## 5. What failed

No change made so far has failed. Things that cost time:

- `.wrap` rules in the phone section override single-class rules, which left a gap above the month. Fixed with `.wrap.notices`.
- The Browser pane closed itself once during a long scripted check. It was not an app error.
- To check dark mode without changing the saved theme, set `document.documentElement.dataset.theme` in the page.
- Besley has no ₱ sign, so that character comes from a fallback font. It looks fine on Windows.

- Python is not installed. Use Node for scripted edits.
- Source files can have CRLF line endings, so normalise them before matching text in a script.
- Port 5173 was taken, so the preview ran on 5174. Use the address the preview tool reports.
- When testing by script, wait about 300 ms after clicking "Simulate savings" before clicking a card; otherwise the click lands before the mode is on.
- The user may click in the preview tab during tests, which looks like a bug. Use a separate tab.
- The first Netflix logo had a black square and the first HBO Max logo was the old "max" one. Both were replaced.

## 6. What comes next

1. Get the user's feedback on Overview and make any changes.
2. **Spending** (`src/InsightsPage.jsx`): rename the heading from Insights to Spending; keep every figure and the monthly/yearly switch; use ruled lists instead of boxes.
3. **All subscriptions** (`Cards`, `SubCard`): a ruled list on white paper instead of a card grid. Keep search, filters and every action. A test checks for `sub-card-price-row` and `sub-category` in `components.jsx`; update it if those names go.
4. **Cancel guide** (`GuidePage`): a searchable list of services with the same steps dialog. Keep the HBO Max credit, and remove inline styles.
5. **Dialogs, notices, empty states:** same behaviour, new look. Check contrast inside them.
6. **Landing page:** same words, new look, and dark mode for the first time. Includes findings 6 and 9 there. Do not change the copy (17) or add the wallet (16).
7. **Clean-up:** remove unused classes and `src/landing.css`. `src/pages/ImportPage.jsx` is unlinked and lost some styling; leave it.
8. **Final checks:** all tests, the build, every page in both modes on desktop and phone, keyboard, Escape in the wallet, reduced motion.
9. Ask before committing. Ask separately before findings 14, 16, 17 or 19.

Ideas suggested to the user but **not approved**; ask before building any:

- Download and restore a backup file, since data lives in one browser
- Put the working wallet on the landing page
- Accounts, sync and email reminders (needs a server)
- Card states: due ribbon, trial countdown, a cancelled card cut in half
- Card backs with details, price increase history, shared plans, a "still using this?" check-in, a year-end recap

## 7. Architecture

- React 18 and Vite 5, plain CSS, no other runtime libraries. `npm run dev`, `npm test`, `npm run build`.
- Hash routes in `src/App.jsx`: `#/home` (landing), `#/overview`, `#/cards`, `#/guide`, `#/calendar` (Overview, at the month), `#/wallet` (Overview, at the wallet), `#/insights` (called Spending in the menu).
- `src/lib/store.js` is the only data layer. It is async on purpose so a backend can replace it later. Data is in localStorage under `subtrack.v1`; do not rename that key.
- Wallet: `layout()` works out every position from the available width, inline styles apply them, and CSS transitions do the motion. Closed, open and resized states all go through it.
- CSV import code remains in `src/lib/import` and `src/pages/ImportPage.jsx`, but the feature was removed on purpose and is not linked. Do not bring it back unasked.
- The root `js/` and `css/` folders are an older version of the app; the live code is in `src/`.

## 8. Design

**The desk diary.** A pale blue desk by day, a navy one at night, with white (or navy) paper on it. Besley throughout. The month's name is the biggest thing on the site. Full-width sections, ruled lines instead of boxes, 4px buttons, 6px paper.

| Part | Token | Light | Dark |
|---|---|---|---|
| Desk | `--bg` | `#D6E4F2` | `#10172E` |
| Paper | `--card` | `#FFFFFF` | `#1C2647` |
| Text | `--tx` | `#1A2550` | `#E6EDF7` |
| Quiet text | `--mu` | `#43507A` | `#A9B6D3` |
| Main button | `--ac` / `--on-ac` | navy / white | pale blue / navy |
| Spending band | `--band` | `#1A2550` | `#26335F` |
| Selected day | `--pick` | `#FBE3CF` | `#5C3318` |
| Focus outline | `--focus` | `#A34A12` | `#F2A66F` (also on the band in light mode) |

- Use tokens only; no separate dark rules per component. Text is at least 4.5:1, outlines and field borders 3:1, targets 44px, fields 16px.
- On phones, dates show the logo only. A day with several renewals shows the first logo and "+2".
- The wallet's leather, dealing animation, card design and simulator do not change. Card text is always white; `SHADES` holds six hand-picked brand colours and others are darkened to at least 5.6:1.
- Keep working: light and dark mode, reduced motion, keyboard use, and Escape (leaves the simulator, then clears the selection, then closes the wallet).
- The original mockup is `project/Diary.dc.html` in https://claude.ai/artifact/684F98iVRFPWJeCZob2NjF (slug `2979e614-8948-4c2e-81a1-b86f22c9950e`).

## 9. Security

- No server, accounts or bank connections. All data stays in the user's browser, and clearing site data erases it.
- No passwords, API keys or tokens exist in the project. Keep them out of the code and this file.
- Logos are local files shown through `<img>`. Check any new SVG for scripts or outside links before adding it.
- Cancel links that users paste go through `safeUrl` in `src/lib/cancel.js`. Keep using it for links.
- Logos are trademarks of their owners; check brand rules before a public launch.
- Accounts or sync would need proper sign-in, encrypted connections and per-user access checks, planned before building.
