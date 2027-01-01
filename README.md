# Montra

Montra puts your subscriptions on one calendar: what renews, when, and what it adds up to in a year. You sign in with Google, and your subscriptions are saved to your account. There is no bank connection. A demo with sample subscriptions works without an account.

**Live site:** [montra-puce-nine.vercel.app](https://montra-puce-nine.vercel.app)

The site has two parts:

- [`/`](https://montra-puce-nine.vercel.app/) is the landing page. It introduces Montra and saves nothing.
- [`/app/`](https://montra-puce-nine.vercel.app/app/) is the app, where you keep your subscriptions.

## What the app does

- **Overview:** a month calendar with every renewal, and a leather wallet that deals out your subscription cards. "Simulate savings" shows the yearly total without the cards you switch off, and changes nothing you saved.
- **Spending:** monthly and yearly estimates, spending by category, your budget and your highest costs.
- **All subscriptions:** search, filter, sort, add, edit, pause, cancel and delete.
- **Cancel guide:** steps for cancelling 18 popular services.
- **Reminders:** 1, 3 or 7 days before a renewal, shown in the app. You can also download a calendar file (`.ics`) to get alerts on your phone or computer.
- **Account (required):** sign in with Google on the landing page or in the app. Your subscriptions come back after you clear the browser or change devices.
- **Demo:** `/app/?demo` is the whole app with sample subscriptions. Its data stays in that tab and is gone when the tab closes.
- **Settings:** currency, monthly budget, usual reminder and theme.

To look around first, choose "Load sample data" on the empty Overview page. "Remove sample data" deletes the samples and keeps anything you added.

## Limits

- Subscriptions added before accounts were required are still in that browser, and move into the account at the first sign-in there.
- The online copy is not end-to-end encrypted: whoever manages the Firebase project can open it.
- In-app reminders appear only while Montra is open. The calendar file is a copy, so download it again after you change a subscription.
- Spending figures are estimates from the prices you enter, not payment history.

## Where things are

Montra uses React, Vite, plain CSS and Firebase.

| Path | What it holds |
|---|---|
| `index.html`, `src/landing.jsx`, `src/LandingPage.jsx`, `src/landing.css` | Landing page |
| `privacy/index.html`, `terms/index.html` | Privacy policy and terms of use. Update them when what Montra stores or shares changes |
| `app/index.html`, `src/main.jsx`, `src/App.jsx`, `src/pages.jsx` | App |
| `src/styles.css` | Colours and styles shared by both |
| `src/lib/store.js` | Reads and writes saved data (`localStorage`, key `subtrack.v1`) |
| `src/account.js`, `src/lib/firebase.js`, `src/lib/merge.js` | Signing in, the online copy, and combining copies from several devices |
| `src/firebase-config.js`, `firestore.rules` | Firebase project settings, and who may read the online copy |
| `src/lib/data.js`, `src/lib/cancel.js` | Services, categories and cancel steps |
| `public/start.js` | Runs before the page is drawn: redirects old links and sets the saved theme |
| `public/logos/` | Service logos |
| `tests/` | Tests |

## Hosting

The live site runs on Vercel. `vercel.json` selects the Vite preset and sets the security headers and caching, and `404.html` is shown for unknown addresses. The security headers block inline scripts and files from other sites, except the Google addresses that signing in needs, so put any early script in `public/start.js`.

Sign-in uses Firebase Authentication (Google) and Cloud Firestore. It stays hidden until `src/firebase-config.js` is filled in.

## Credits

- The typeface is Figtree, under the licence in `src/fonts/OFL.txt`.
- The HBO Max logo is from [selfh.st/icons](https://selfh.st/icons/), unmodified, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Sources for the other logos are in `public/logos/README.txt`.
- All logos are trademarks of their owners.
