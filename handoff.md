# Montra handoff

Updated 2027-01-01. Project root: `C:\Users\Yuan Benedict Chavez\Documents\Git Personal Projects\Montra`

## 1. Goal

A subscription tracking website where users can view all their subscriptions in one place. It should feel creative and professional at the same time. The leather wallet on the Overview page is the signature feature.

## 2. Where we are now

**Newest (2027-01-01): final checks done and the README rewritten (item 39), NOT committed yet.** The user said the project is finished after this. The light/dark switch (item 38) is committed in `ef3136a` and live. 60 of 60 tests pass and the build succeeds.

**Before that (2027-01-01): an account is now required, with a demo for people who want to look first. Committed in `b21e2f1` and live** (see items 34 to 36). 60 of 60 tests pass and the build succeeds. The user also confirmed that sign-in works on the live site, limited the Firebase key to Montra's addresses, and had a "Secrets and API keys" rule added to their global `CLAUDE.md`.

**Before that (2027-01-01): optional Google sign-in with a Firebase backup is built, works with the user's real Firebase project, and is live.** The user committed and pushed everything themselves in `2ce79f5`, and https://montra-puce-nine.vercel.app runs it. See item 33 and "What comes next". 59 of 59 tests pass and the build succeeds.

**Before that (2027-01-01): Montra was prepared for Vercel, and the user deployed it.** Items 1 to 31 are committed (item 31 in `0e113c2`). The user liked the sample data button and the wallet hover, and asked for finishing touches before deployment. Item 32 holds them (committed in `2ce79f5`). The user also asked for **concise code**: compact it wherever nothing is affected.

The user chose **design C, "the desk diary"**. All audit findings are done, including 14 and 19, which the user approved on 2027-01-01.

- **Every page is converted:** Overview, Spending, All subscriptions, Cancel guide, dialogs and the landing page (now with dark mode).
- **Font changed on 2026-12-31:** the user disliked "the editorial look with underlines". They chose **Figtree** instead of Besley, and bold links that tint on hover instead of underlines. Do not bring back serif type or underlines.
- 41 of 41 tests pass and the production build succeeds. At 375px, in both themes, all five pages and four dialogs had no sideways scroll, no text under 4.5:1 and no target under 44px. That contrast scan ran before the font change; the colours did not change.
- Not checked: a full Tab-key run by hand, reduced motion live in the browser (only its CSS rule is tested), real phones.
- The page conversions and font change are committed (`0811ac9`). The animations and card tilt (items 15 and 16) are committed (`63d3c51`). The day popup and page slide removal (items 17 and 18) are committed (`75e9643`). Item 19 (popup scroll fix) is committed (`df2c6f1`), and so are items 20 and 21 (landing laptop and phone, icons, back to top; `3f26f7c`). The audit file is committed (`d3f49a2`). The fixes for findings 20, 21, 22, 27 and 29 (item 22) are committed (`4db144a`), and findings 30 to 38 (item 23) are committed (`16f5429`). Findings 39 to 44 and the card hover fix (items 24 and 25) are committed (`296103f`). The two-site split and Loud diary (item 26) are committed (`f93b2b7`). The phone layout (item 27) and the new subscription pop-up (item 28) are committed (`64ba5cd`). Reminders and the calendar file (item 29) are committed (`5e92353`). The wallet hover (item 30) is committed (`780e8d0`). Removing sample data (item 31) is committed (`0e113c2`). Run `git status` to confirm. The user said the laptop and phone look good; the rest wait for feedback. Do not commit or push without the user's go-ahead.

**Montra is now two separate sites, and the Loud diary landing page is built (2026-12-31, committed).**

- `/` is the landing page and only markets Montra. `/app/` is the main website, where people use it. The user asked for this distinction: keep it. Marketing never goes in the app, and the landing page saves nothing but the light or dark choice, which the user asked for.
- The user chose the full Loud diary with entrance and scroll motion, and approved the drawings as final art. That approved and settled findings 16, 17, 23, 24, 25, 26 and 28.
- Antislop mode for this work: during. The check is in `anti-slop/gate-loud-diary-2026-12-31.md`.
- 43 of 43 tests pass and the build succeeds. Checked at 320, 375, 768, 900, 1280 and 1440px across the two themes: no sideways scroll, no target under 44px, no text under 4.5:1.
- Not checked: the reduced-motion setting switched on in a real system (only its fallback state), Firefox and Safari, real phones.
- **User's feedback:** the landing page looks nice; next, make the phone version more consistent and good-looking. That is done (item 27), and the user said it is better now. They then asked for a less clunky "Add a subscription" pop-up on web and mobile: done (item 28), and the user said it looks better.
- **Latest work:** the user asked how to set up notifications and chose "In-app plus calendar". Built (item 29) and committed; the user said it is good. They then asked for a better wallet hover on web and mobile: done (item 30), and the user said it is good. They then asked for a way to delete the sample data: done (item 31), and the user said it is good.

**Audit 003 is finished.** Findings 30 to 44 in `anti-slop/audit-003-2026-12-31.md` are all fixed and checked. The user approved 39 to 44 on 2026-12-31.

## 3. Files being worked on

| File | What it holds |
|---|---|
| `src/styles.css` | All styles. Colour tokens at the top, then header, month, band, cancel steps, lists, Spending, dialogs, phone rules, wallet. Loaded by both sites |
| `src/fonts/` | Figtree files and their open licence (`OFL.txt`) |
| `index.html`, `src/landing.jsx` | Entry of the landing page. |
| `app/index.html`, `src/main.jsx` | Entry of the app |
| `public/start.js` | Runs before either page is drawn: sends old links to the app and sets the saved theme |
| `404.html`, `vercel.json` | Page for unknown addresses; Vercel build, security headers and caching |
| `public/icon.svg`, `public/apple-touch-icon.png` | The letter M icon the user chose |
| `src/LandingPage.jsx` | The landing page: hero, `MonthSection`, `WalletSection`, `CancelSection`, logo wall, tear-off leaf |
| `src/landing.css` | Styles only the landing page uses, including the laptop and phone |
| `src/art.jsx` | The clock, scissors and wallet drawings, with separate moving parts |
| `src/theme.js`, `src/lib/examples.js`, `src/lib/card-color.js` | Shared theme hook, the six example subscriptions, card colours |
| `privacy/index.html`, `terms/index.html` | Privacy policy and terms of use |
| `src/Showcase.jsx` | The interactive laptop and phone on the landing page |
| `src/Month.jsx` | The month: name, sentence, date grid, `DayPopup`, "Coming up" |
| `src/lib/month.js` | `monthSummary()`, `count()`, `longDay()` |
| `src/pages.jsx` | `Overview`, `Spending` (the band), `Leaving` (cancel steps), `Cards`, `GuidePage` |
| `src/InsightsPage.jsx` | The Spending page |
| `src/components.jsx` | `Icon`, `BackToTop`, `SubRow` (one line of All subscriptions), `Tile`, `Pill`, the options menu |
| `src/App.jsx` | Routes, header, footer, `goTo()` scrolling |
| `src/Dialogs.jsx` | All dialogs. `FormDialog` is the Add and Edit pop-up, `RemindersDialog` holds the reminders and the calendar download |
| `src/lib/samples.js` | The six samples, and `markOldSamples()` |
| `src/lib/reminders.js` | `leadDays()` (timing for one subscription), `usualLead()`, `dueSoon()` |
| `src/lib/ics.js` | `calendarFile()`, which builds the downloadable calendar file |
| `tests/reminders.test.js` | Tests for timing and the calendar file |
| `src/motion.jsx` | Shared motion: `useSeen`, `useScrolled`, `useRolling`, `Amount`, `transition()`, `turnLeaf()` |
| `src/Wallet.jsx` | The wallet, including `tilt()` for the card lean |
| `tests/design.test.js` | Contrast of every colour pair in both modes, 44px targets, 16px fields, reduced motion, no outside fonts |
| `src/account.js`, `src/AccountDialog.jsx` | Signing in and backing up; the account window |
| `src/lib/firebase.js`, `src/lib/merge.js`, `src/firebase-config.js`, `firestore.rules` | Firebase calls, combining copies, project settings, access rules |
| `tests/account.test.js` | Tests for backup, merging, sign-out, rules and headers |
| `tests/samples.test.js` | Tests for removing sample data |
| `tests/month-summary.test.js` | Tests for the month sentence |

`src/CalendarPage.jsx` was deleted: the month on Overview replaced it.

## 4. What changed

1. **Navigation:** the Cards tab was removed at the user's request. The page still exists at `#/cards`, reached through "All subscriptions" on the wallet and on Spending. It is the only place to search, filter or see cancelled subscriptions.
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
13. **Remaining pages converted:** one white sheet with ruled rows instead of card grids. `SubCard` and `AddTile` became `SubRow`; `src/landing.css` was deleted. Escape now closes the options menu on a row. All subscriptions has a "Show all subscriptions" button when filters match nothing.
14. **Figtree replaced Besley and all underlines were removed.** The current page in the menu has a filled background.
15. **Animations (2026-12-31):** the user asked for more creativity, animations and effects. All come from the diary idea and play once: month leaves turn, the month name is inked in, renewal logos are stamped on, the selected day is swept with colour, amounts count up, spending lines and bars draw when reached, the theme spreads from its button, dialogs lift, and the landing laptop opens as the phone rises. The wallet's leather, dealing and card design were left alone on purpose.
16. **Card tilt and shine (approved by the user):** open wallet cards lean towards the mouse, with a faint glow and a bright edge. Mouse only; off for touch, reduced motion, while dealing, and no shine on cards switched off in the simulator. Keep the glow at 8% or less: the lowest text contrast is 4.66:1 on the Spotify card.
17. **Day popup (the user asked for it):** clicking a date opens its renewals beside the square, or as a sheet from the bottom on phones. It closes with the X, Escape, a click outside or a second click on the date, and stays open behind Edit and How to cancel. The side panel is gone, the calendar has the full width, and "Coming up" is one row under it. Only an open day is highlighted.
18. **Page slide removed (the user asked):** switching pages is instant again. Do not add a transition between pages.
19. **Popup scroll fix (the user reported it):** clicking a date made the page jump down, because focus moved into the popup before it was positioned. Focus now uses `preventScroll`, and the popup opens on the side of the date with room on screen. Keep both together.
20. **Laptop and phone on the landing page (the user asked for it):** `src/Showcase.jsx` replaced the static dashboard card in the hero, which showed the old design. Both devices share one example account held in memory only. Switching a subscription off on the phone removes it from the laptop's calendar and rolls the yearly total down; picking a logo on the laptop highlights it on the phone. Up to 600px wide the laptop's dates are a picture, because they are too small to tap.
21. **Landing icons, design and back to top (the user asked):** line icons on the hero points, features (replacing the small labels) and steps, which are now three columns joined by a line; a wall of 17 service logos (HBO Max is left out because its logo needs a credit beside it); and a tear-off calendar leaf showing today's date in the closing section. `BackToTop` in `src/components.jsx` is on the landing page and every app page. It appears after 500px of scrolling and moves focus to the Montra link in the header.
22. **Landing audit fixes 20, 21, 22, 27 and 29 (the user approved these numbers):** Back to top has a card-coloured ring around its focus outline, and on the landing page it waits until the laptop and phone are clear of it (`<BackToTop after=".showcase" />`). Laptop logos sit beside their own date, or under it up to 600px. The laptop and phone stack up to 900px. Disabled buttons show the "not allowed" cursor.

23. **App-page fixes, audit 003 findings 30 to 38:** names no longer squeeze on small screens; dialogs return focus to the button that opened them (`Modal` in `src/Dialogs.jsx`); below 1240px Back to top waits until the wallet or list has passed (`after` and `below` props); the calendar runs edge to edge below 360px and hides prices up to 760px; Escape and Reset keep the keyboard position in the wallet.
24. **Design and wording, audit 003 findings 39 to 44 (the user approved these numbers):** a selected wallet card has a navy outline (pale in dark mode), keyboard focus is orange, and a card that is both shows both. Search and filter boxes have visible labels instead of placeholders. Delete opens `DeleteDialog`, which names the subscription, starts on "Keep it", and stays open if the save fails. After a delete, focus goes to the page heading (`Modal` falls back to `main h1`, which needs `tabIndex={-1}`). Spending uses plain words. The list page is called "All subscriptions" everywhere. Colour buttons are read as names.
25. **Card hover flicker (the user reported it):** a tilted card swung half behind its holder, so it lost the mouse and flickered. The button `.wc-in` now stays still and only `.wc-lean` inside it moves, with the outlines on it. Never put a hover transform on `.wc-in`.
26. **Two sites and Loud diary (the user asked for both):** see section 2. The feature list and three-step row were replaced by a month with giant dates, a wallet whose cards can be left out, and a bill the scissors cut as you scroll, above real cancel steps. The one name for opening the app is "Open Montra". Each app page now has its own browser title.
27. **Phone layout (the user asked for it):** the last `@media(max-width:600px)` block in `src/landing.css` was rewritten. Every section shares one gutter (16px), one padding (64px), one heading size and one text size, and main buttons are full width. The header is one sticky 56px row with the name and section links; "Open Montra" is hidden there because the hero button is on the first screen. The laptop now comes before the phone, and both fit an 812px tall screen, so a switch and the laptop's change are seen together. Dates and cancel buttons share the same two columns. In the app, only the logo and menu on All subscriptions moved to the top of tall rows (430px and below). Checked at 320, 360, 375, 430, 600, 601 and 768px: no sideways scroll; at 320px every target is at least 44px and nothing is clipped. On screens shorter than about 800px the lower phone rows still need a scroll.
28. **Add and Edit subscription pop-up (the user called the old one clunky):** 1,186px tall before, about 670px now, so it fits one screen on desktop and at 375 x 812. All 18 logos show at once and picking one fills name, category and colour. Week, Month and Year are buttons; the price shows its currency sign; ticking "This is a free trial" renames the date to "Trial ends". Colour, notes and cancel link are folded away, and open by themselves when editing something that has them. The Cancel button became an X. The heading and main button stay put while fields scroll, and errors show above the button. On phones it is a sheet from the bottom, like the day popup, and the keyboard does not open until a field is tapped. Checks and gaps: `anti-slop/gate-subscription-form-2026-12-31.md`.
29. **Reminders and calendar file (the user approved this plan):** the Add and Edit pop-up has "Remind me before it renews": Off, 1, 3 or 7 days. It is saved as `remind` on the subscription only when picked (0 is off); otherwise the usual timing from Settings applies, with at least 7 days for trials and yearly plans. Ticking or unticking the trial box clears the pick. The Reminders pop-up has the new look, groups "Today" and "Next 7 days", and focuses its heading after a dismiss. The usual timing is now set only in Settings, which otherwise keeps its old look. "Download calendar file" makes `montra-renewals.ics` in the browser: one repeating event per active subscription, alerts at 9 in the morning, a separate event for a trial's end, and no notes or cancel links. Month-end dates use a special repeat rule so short months are not skipped. Events keep the same ID in every download, so some calendars can update them, but events of cancelled subscriptions must be deleted by hand. Checks and gaps: `anti-slop/gate-reminders-2026-12-31.md`.
30. **Wallet hover (the user disliked the old one):** the front used to swing out like a door, which showed a plain brown slab and was cut off on phones. Now the closed wallet lifts 5px, its two cards slide up and fan out, a soft light follows the mouse on the leather, and the "Open wallet" pill turns cream. Pressing pushes the leather down 2px while the cards stay up. On touch screens the cards also rise once when the wallet scrolls into view, and never again on that visit. Keyboard focus raises the cards too. The button itself never moves, so the mouse cannot lose it. Reduced motion keeps only the pill colour change. Checked at 320, 375 and 1280px, in light mode and, at 320px, dark mode. Not checked: a real phone, Safari and Firefox.
31. **Remove sample data (the user asked for it):** samples are saved with `sample: true` through `store.addSamples()`. While any exist, a strip at the top of every app page says so and has "Remove sample data" (one click, no confirmation). It removes only samples: subscriptions the user added stay, and saving the edit form on a sample sets `sample: false`, so it counts as theirs. A paused or cancelled sample is still a sample. Removing also saves `settings.offerSamples: false`, which hides "Load sample data" on the empty page for good; there is no button to bring it back. Samples loaded before this change carry no mark; `markOldSamples()` in `src/lib/samples.js` adds it when all six are still there with their original prices and dates. Otherwise they must be deleted one by one.
32. **Ready for Vercel (the user chose Vercel and the letter M icon, and approved findings 14 and 19):** `public/start.js` sets the saved theme before the page is drawn, and `useTheme()` does nothing until settings load, so dark mode no longer flashes light. The browser bar colour follows the theme. Added the icon, link-preview text, a no-JavaScript message, `404.html` and `vercel.json`. The old `js/` and `css/` folders and 13 checklists were deleted, and the README was rewritten. Checked on the production build with the `vercel.json` headers, at 375 and 1280px: redirect, theme switch, calendar download, adding a subscription, Escape, 404, empty pages, paused, cancelled, trial and over-budget rows. No security policy violations, sideways scroll, low contrast or small targets. Not checked: Vercel itself, and the flash by eye on a slow connection.
33. **Accounts (the user asked for subscriptions to survive clearing the browser, then chose Firebase, Google sign-in, and optional):** localStorage stays the working copy. Signed-in users also get one Firestore document, `users/{uid}`, holding all their data as text (`json`) and `updatedAt`. Every subscription and setting carries the time of its last change, deletions are remembered, and `src/lib/merge.js` combines copies inside a transaction, so a cleared browser or second device never overwrites the backup. Copies run on load, after each change, when the tab is shown again and when back online. Samples are never uploaded. Signing out removes subscriptions from the browser (only once they are backed up); deleting the account removes the online copy and keeps the browser's. A browser holding one account's data refuses a different account. Places to sign in: the empty Overview page, a strip once someone has their own subscription ("Not now" hides it for good), and Settings. Landing wording became "No sign-up needed" and "unless you sign in". Everything about signing in is hidden while `apiKey` in `src/firebase-config.js` is empty. Checked in the browser with a stand-in for Firebase: sign in, clear, restore, blocked and closed pop-up, offline, expired, wrong account, sign out, delete, at 320 and 375px, plus Settings at 1280px. Then checked with the real Firebase project and Google account (see "What comes next", item 1). Known effect: if someone re-adds a subscription after clearing and then signs in, it appears twice.

34. **Account required, sign-in on the landing page, and a demo (user request, replaces "optional" in item 33; committed in `b21e2f1`):**
    - `/app/` shows `SignInPage` until someone signs in (`locked` in `src/App.jsx`). If `apiKey` is empty, the app opens without it.
    - The landing page opens the same sign-in dialog ("Sign in" in the header, also on phones, and "Create your account"), then goes to `/app/`. Signed-in visitors see "Open Montra". On phones the header's section links are hidden to make room.
    - `/app/?demo` is the real app with six samples. Its data is in `sessionStorage` (`demo` and `box()` in `src/lib/store.js`), so it never mixes with an account and goes away with the tab. Signed-out visitors reach the cancel guide through the demo.
    - Subscriptions saved in a browser before this change are kept, mentioned on the sign-in page, and added to the account at the first sign-in there.
    - Deleting an account now also clears this browser's copy; before, it stayed.
    - Removed: "Your data stays in this browser.", the "saved in this browser only" strip and the "Used Montra before?" line.
    - Checked with a stand-in for Google at 320, 375 and 1280px: blocked pop-up, sign in, older data moved, sign out, sign back in, delete, demo, no sideways scroll. The user confirmed that real Google sign-in works after this change. Not checked on a real phone.

35. **Exit demo (the user asked for it; committed in `b21e2f1`):** the footer's "About Montra" was too far down, so `/app/?demo` has a thin bar (`.top-bar`) that stays at the top while scrolling: "Exit demo" goes to the landing page, and "Create your account" (or "Open my account") moved there from the demo notice. What was tried is still there on returning in the same tab. The bar never shows outside the demo. Checked at 320 and 1280px, by keyboard, in light and dark mode.

36. **Privacy policy and terms (the user asked for them; committed in `b21e2f1`):** `/privacy/` and `/terms/` are plain HTML pages using `src/styles.css` (`.legal`) and `start.js`. A "Back" button stays at the top (`.top-bar`); `public/back.js` returns to the previous Montra page, or the home page if the page was opened directly. They name the user and their Gmail address, which the user chose to publish, and Philippine law. Both are linked from the landing footer, the app footer and the sign-in window ("By continuing, you agree…"). Every statement matches the code on 2027-01-01, so update the page and its date whenever Montra stores or shares something new (analytics, email reminders, a new provider). They promise that important changes are announced in Montra first; no announcement feature exists yet. Not reviewed by a lawyer. Checked at 320 and 1280px; lowest contrast 6.09:1.

37. **Link-preview picture (the user approved the draft; committed in `fb2b0f4` and live):** `public/link-preview.png` (1200 x 630) repeats the landing headline and drawings, with a large wallet and a navy strip. It has no service logos on purpose. Only the landing page's `index.html` points to it, by full address, so update `og:url` and `og:image` if the domain changes. It is a fixed picture: redraw it if the headline or art changes. Contrast 11.4:1 and 14.7:1. Not tested in real chat apps.

38. **Light/dark switch on the landing page (the user asked for it; committed in `ef3136a` and live):** a sun or moon button in the header, at every width, between the section links and "Sign in". `ThemeButton` in `src/components.jsx` is now the one button both sites use, and both share the saved theme. Until someone picks, Montra follows the device. If storage is blocked, the switch still works for that visit. If saved data can't be read, the landing page doesn't write, so the app can still show its warning. The header's section links now hide at 700px instead of 600px, because the extra button pushed "Sign in" onto two lines. Checked at 320, 620, 701 and 1280px, by keyboard, after a reload, and in the demo.

39. **Final checks and README (the user asked for both; uncommitted):** the README now has the preview picture, the demo link, how to run Montra (Node 24.12 or newer, required by Firebase) and how to host a copy. "Color, notes and cancel link" in the Add and Edit pop-up became "Colour", matching the other pages. Checked on the live site: the theme switch and its saved choice, no dead links on the landing page, the four demo pages at 375px in both themes (no sideways scroll), the Add pop-up with Escape and focus return, no console errors, signed-out Firestore reads refused (403), and file names matching a local build. `npm audit` found nothing in the packages that ship.

## 5. What failed

No change made so far has failed. Things that cost time:

- `.wrap` rules in the phone section override single-class rules, which left a gap above the month. Fixed with `.wrap.notices`.
- The Browser pane closed itself once during a long scripted check. It was not an app error.
- To check dark mode without changing the saved theme, set `document.documentElement.dataset.theme` in the page.
- Figtree has no ₱ sign, so that character comes from the fallback sans-serif. It looks fine on Windows.
- The browser pane keeps no script variables between separate script calls. Put helpers in the same call.

- Animations stall when the Browser pane is hidden, which looks like stuck elements. Show the pane before testing motion.
- `http://[::1]:5174` has separate storage from `http://localhost:5174`, so use it for test data. On 2027-01-01 both addresses were found empty in the Browser pane; the cause is unknown, and the user was told. To check many widths in one script, load the page in same-origin iframes of each width; use only a few per call, because all 36 page and width combinations take about a minute.
- The pane also runs animations and smooth scrolling slowly. Finish them with `document.getAnimations().forEach(a => a.finish())` before a screenshot, and wait 3 seconds after a smooth scroll.
- Python 3.14 is available as `python` since 2026-12-31 (installed with uv, for the antislop contrast checker). The project itself does not need it.
- Source files can have CRLF line endings, so normalise them before matching text in a script.
- Fractional screen widths (Windows scaling) can fall between `max-width:900px` and `min-width:901px`. Start the second rule at 900px.
- Many iframes in one script closed the Browser pane again on 2026-12-31; two widths per call worked. Reopen it with the full `http://[::1]:5174/app/` address, never `localhost`.
- When running scripts in the Browser pane, always pass the tab's id. The user's own `localhost` tab can come to the front, and it holds their real data.
- The dev server can miss the last of several very quick saves to one file. If a change does not show, save the file again.
- Saved data belongs to one address, so always run on 5174: `npm run dev -- --port 5174 --strictPort`. Servers started from a session stop when the app stops them, so check that it is running first.
- When testing by script, wait about 300 ms after clicking "Simulate savings" before clicking a card; otherwise the click lands before the mode is on.
- The user may click in the preview tab during tests, which looks like a bug. Use a separate tab.
- The first Netflix logo had a black square and the first HBO Max logo was the old "max" one. Both were replaced.

## 6. What comes next

1. Item 39 is waiting to be committed by the user. Safari, Firefox and real phones are still unchecked.
2. Ask the user whether they read the privacy policy and terms (item 36), which are now public and make promises in their name.
3. Subscriptions saved at localhost reach the live site only if the user signs in with the same account in both places. Remind the user.
4. The user's screenshot of a chat link showed only the address, with no title or picture. The live site sends Facebook's crawler the right tags and picture (200), so the likely cause is an older saved copy at Facebook. The user needs to press "Scrape Again" at https://developers.facebook.com/tools/debug/ (needs their login), then send the link in a new message. Ask whether that worked.
5. Ask the user to import `montra-renewals.ics` into a real calendar, above all to check the month-end repeat rule and the alert times.
6. Settings, How to cancel and Delete keep their old look; ask before changing them. `assets/logos/README.txt` belongs to the old app and was not in finding 19; ask before deleting it. `src/pages/ImportPage.jsx` is unlinked; leave it.

For later UI work, load the matching skill before starting. The GSAP skills do not apply: Montra does not use that library.

Ideas suggested to the user but **not approved**; ask before building any:

- Download and restore a backup file, for people who don't sign in
- Email reminders (needs a server)
- Card states: due ribbon, trial countdown, a cancelled card cut in half
- Card backs with details, price increase history, shared plans, a "still using this?" check-in, a year-end recap

Lessons from the variations: keep big headline words readable when a drawing replaces a letter (only O became the clock), and check the "off" states for contrast as well as the normal ones.

Checked again on 2027-01-01 after the `b21e2f1` push: the live pages and their script and style file names match a local build of that commit, the demo and `/app/` load without console errors, and signed-out Firestore reads get 403. A signed-in visit took about 4 seconds to show the subscriptions.

Checked on the live site earlier on 2027-01-01: `/` and `/app/` load, `/app` redirects to `/app/`, the icon, `start.js` and security headers are served, and an unknown address shows Montra's own 404 page.

## 7. Architecture

- React 18 and Vite 5, plain CSS, and Firebase (Auth and Firestore Lite), which is downloaded only by people who sign in or open the sign-in window. `npm run dev`, `npm test`, `npm run build`.
- Vite entry pages `index.html` (landing, `/`) and `app/index.html` (app, `/app/`), plus the static privacy, terms and 404 pages, set in `vite.config.js`. They share one address, so the app keeps its saved data. The landing page saves only the theme, through `store.setSettings()`.
- Hash routes in `src/App.jsx`, all under `/app/`: `#/overview`, `#/cards`, `#/guide`, `#/calendar` (Overview, at the month), `#/wallet` (Overview, at the wallet), `#/insights` (called Spending in the menu).
- `src/lib/store.js` is the only code that changes saved data. `src/account.js` (`useAccount`) copies it online through `src/lib/firebase.js`, the only file that talks to Firebase. Data is in localStorage under `subtrack.v1`; do not rename that key.
- Wallet: `layout()` works out every position from the available width, inline styles apply them, and CSS transitions do the motion. Closed, open and resized states all go through it.
- CSV import code remains in `src/lib/import` and `src/pages/ImportPage.jsx`, but the feature was removed on purpose and is not linked. Do not bring it back unasked.

## 8. Design

**The desk diary.** A pale blue desk by day, a navy one at night, with white (or navy) paper on it. Figtree throughout, no underlines: links are bold and tint on hover (`--tint`). The month's name is the biggest thing on the site. Full-width sections, ruled lines instead of boxes, 4px buttons, 6px paper.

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

- `.day-pop` must stay outside `.month-stage`: its perspective would trap the phone sheet, which is fixed to the screen.
- The landing page is loud on purpose (weight 900, very large type, peach section) and the app is calm. Scroll motion uses `useScrolled()`, which sets `--p` from 0 to 1; styles must look finished when `--p` is missing.
- New motion belongs in the Motion block of `src/landing.css`, `src/styles.css` or `src/motion.jsx`, plays once, never loops, and must do nothing under reduced motion (`calm()` in scripts).

## 9. Security

- `vercel.json` sets a strict Content-Security-Policy: only files from the site itself, plus the Google addresses sign-in needs. Inline `<script>` blocks, outside scripts and framing are blocked, so put early scripts in `public/start.js`.
- No bank connections. Using the app needs a Google sign-in; the demo's data stays in its tab. A copy of each person's data is in Firestore, readable by its owner and by whoever manages the Firebase project; the sign-in window says so.
- `firestore.rules` is what protects the online copies. It must be published in the Firebase console, and the database must never be left in test mode.
- The Firebase web config (including its `apiKey`) is public by design. Service account keys are not: never add one.
- On 2027-01-01 GitHub secret scanning flagged that `apiKey` (commit `2ce79f5`). It is the only key in the history. Checked live: signed-out Firestore reads are refused and the key has no Gemini access, and since the same day it is limited to Montra's addresses (live site, firebaseapp.com, localhost:5173); a request from another website gets 403. A new domain must be added to that list in Google Cloud and to Firebase's authorized domains. Ask whether the GitHub alert is closed. Rewriting git history or moving the key to an environment variable would not hide it, because the browser needs it.
- `.gitignore` covers `.env*`, keys, service account files, local databases and logs (added 2027-01-01).
- No passwords, private keys or tokens exist in the project. Keep them out of the code and this file.
- Logos are local files shown through `<img>`. Check any new SVG for scripts or outside links before adding it.
- Cancel links that users paste go through `safeUrl` in `src/lib/cancel.js`. Keep using it for links.
- Logos are trademarks of their owners; check brand rules before a public launch.
