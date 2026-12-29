# Beta feedback and home screen install

Covers the feedback and install parts of issue #55.

## Feedback link

Help can show one "Send feedback" button that opens an outside page. No destination is approved in this repo yet, so the button is **hidden until Aiden supplies one**.

### The one thing to supply

Set this environment variable for Production in the Vercel project, then **redeploy**:

```
NEXT_PUBLIC_FEEDBACK_URL=https://<your form or page>
```

Next.js writes `NEXT_PUBLIC_` values into the app while it builds, and `/help` is built ahead of time. Saving the variable in Vercel changes nothing until a new build runs. The same is true for changing or removing it.

The value is public. Anyone can read it in the app, so do not use a private or secret link.

### What is accepted

An `https://` address on a named host, with an optional path. Anything else hides the button, and the build log says it was rejected (the value itself is not logged).

| Rejected | Why |
| --- | --- |
| `http:`, `javascript:`, `data:`, `mailto:`, anything but `https://` | Only a normal secure web page |
| `user:password@` or any `@` before the path | No embedded credentials, no lookalike hosts |
| Any `?` query or `#` fragment | Nothing prefilled or tracked rides along with the link |
| IP addresses, `localhost`, single-word hosts, custom ports, trailing dot | Testers see the host name, so it has to be recognizable |
| Spaces, backslashes, quotes around the value, non-ASCII characters | The browser would silently rewrite them. Use the punycode or percent-encoded form |

Share links often end in something like `?usp=sharing`. Delete that part before saving the value.

### Choosing a destination

- Paste the final address, not a shortener. Help shows the host in your link, and a shortener would hide where the tester ends up.
- Open the link in a private window first. If it asks for a sign-in your testers do not have, pick another or change the form's settings.
- GitHub issues on this repository are public, and testers need a GitHub account.
- The form or service decides what it records about a visitor. Turn off email collection there if you do not want it.

### What travels with the link

Only the address above. It is the same for everyone, opens in a new tab, and sends no referrer. FridgeQuest adds no account id, pantry, recipe, or photo data. Testers choose what they type.

### After redeploying

1. Open `/help` signed out. The "Beta feedback" card sits under the Kitchen guide and names the right host.
2. Tap "Send feedback". The right page opens in a new tab.

## Home screen install

The app stays online-only. There is no offline support and nothing is cached by the service worker.

Checked on desktop Chromium against a local production build: the manifest and every icon load, each PNG's real size matches its declared size, the maskable art sits inside the 80% safe circle, and Chromium reports no installability errors. The same asset addresses answered on `https://fridg3qu3st.vercel.app`.

### iPhone Safari check: PENDING

Nobody has run this on an iPhone. Desktop checks do not stand in for it.

Device: ______  iOS version: ______  Date: ______

Before you start: if you need a new account, create it and confirm the email in Safari first. A confirmation link opens in Safari, so a sign-up started inside the installed app is likely to fail to confirm.

| Do this | Expected | Result |
| --- | --- | --- |
| In Safari, open `https://fridg3qu3st.vercel.app/help` while signed out | Help loads without asking you to sign in | |
| Tap Share, then Add to Home Screen | The preview shows the smiling tomato and the name FridgeQuest. If there is an "Open as Web App" switch, it is on | |
| Tap Add and find the icon | Tomato on a cream square, not a letter or a screenshot, not clipped by the rounded corners | |
| Open FridgeQuest from the icon | Opens on Home with no Safari address bar or toolbar | |
| Look at the top and bottom edges | The header is clear of the clock and notch. The bottom tabs are clear of the home bar and all tappable | |
| Sign in, close the app fully, open it again | You may have to sign in once even if Safari already was. After that you stay signed in | |
| Tap the `?` button | Help opens | |
| Tap "Send feedback" (only once configured) | The outside page opens in a browser view over the app. Closing it returns you to Help | |
| Turn on Airplane Mode and reopen the app | A connection error or blank page, with no saved pantry. This is expected | |
