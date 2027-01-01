# Montra

Montra puts your subscriptions on one calendar: what renews, when, and what it adds up to in a year. You type in each subscription yourself, so there is no bank connection.

[![Montra: subscriptions, under control](public/link-preview.png)](https://montra-puce-nine.vercel.app)

- [Visit Montra](https://montra-puce-nine.vercel.app)
- [Try the demo](https://montra-puce-nine.vercel.app/app/?demo) with sample subscriptions, no account needed

The landing page is at `/`. The app, where you keep your subscriptions, is at `/app/` and needs a Google sign-in.

## What you can do

- **See the month:** every renewal sits on its date, with what is coming up next.
- **Open the wallet:** your subscriptions come out as cards. "Simulate savings" shows the yearly total without the ones you switch off, and changes nothing you saved.
- **Check your spending:** monthly and yearly estimates, categories, highest costs and an optional budget.
- **Manage the list:** search, filter, sort, add, edit, pause, cancel and delete.
- **Cancel a service:** follow the steps for 18 popular ones.
- **Get reminded:** 1, 3 or 7 days before a renewal in the app, or through a calendar file (`.ics`) you download.
- **Switch devices:** your subscriptions are saved to your account, so they come back after you clear the browser or sign in somewhere else.

It has light and dark modes and works on phones and computers.

## Good to know

- The demo's data stays in its tab and is gone when you close it.
- In-app reminders appear only while Montra is open. The calendar file is a copy, so download it again after you change a subscription.
- Spending figures are estimates from the prices you enter, not payment history.
- Your account's data is not end-to-end encrypted: whoever manages the Firebase project can open it. See the [privacy policy](https://montra-puce-nine.vercel.app/privacy/) and [terms](https://montra-puce-nine.vercel.app/terms/).

## Run it on your computer

You need Node.js 24.12 or newer.

```
npm install
npm run dev
```

Then open http://localhost:5173. `npm test` runs the tests, and `npm run build` makes the production files in `dist/`.

## Where things are

Montra uses React, Vite, plain CSS and Firebase.

| Path | What it holds |
|---|---|
| `src/LandingPage.jsx`, `src/Showcase.jsx`, `src/landing.css` | Landing page |
| `src/App.jsx`, `src/pages.jsx`, `src/Month.jsx`, `src/Wallet.jsx`, `src/InsightsPage.jsx`, `src/Dialogs.jsx` | App |
| `src/styles.css`, `src/theme.js` | Colours, styles and the light or dark theme, shared by both |
| `src/lib/store.js` | Reads and writes the data saved in the browser |
| `src/account.js`, `src/lib/firebase.js`, `src/lib/merge.js` | Signing in, the online copy, and combining copies from several devices |
| `src/lib/data.js`, `src/lib/cancel.js`, `public/logos/` | Services, cancel steps and logos |
| `privacy/`, `terms/` | Privacy policy and terms. Update them when what Montra stores or shares changes |
| `tests/` | Tests |

## Hosting your own copy

The live site runs on Vercel, set up by `vercel.json`. Its security headers block inline scripts and files from other sites, except the Google addresses sign-in needs, so early scripts go in `public/start.js`.

Sign-in uses Firebase Authentication (Google) and Cloud Firestore. For your own copy:

1. Create a Firebase project and put its web settings in `src/firebase-config.js`. These are public by design. If you leave `apiKey` empty, the app works without accounts and saves only in the browser.
2. Publish `firestore.rules` in the Firebase console. The rules keep each person to their own data.
3. Limit the web key to your site's addresses in Google Cloud, and add your domain to Firebase's authorized domains.
4. Change the site address in `index.html`, which the link preview uses. Put your own name and contact details in `privacy/` and `terms/`.

## Credits

- The typeface is Figtree, under the licence in `src/fonts/OFL.txt`.
- The HBO Max logo is from [selfh.st/icons](https://selfh.st/icons/), unmodified, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Sources for the other logos are in `public/logos/README.txt`.
- All logos are trademarks of their owners.
