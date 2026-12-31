# Supabase security before the beta

What to finish in Supabase before inviting people. Database facts come from read-only queries and the Supabase advisor on 2026-12-30. Dashboard settings were not visible from there, so check each one. Requirements follow Supabase's [production security checklist](https://supabase.com/docs/guides/security/production-checklist).

## Must do before inviting anyone

Dashboard (Aiden):

- [ ] **Account:** turn on two-factor sign-in for the Supabase account, and for the GitHub account if it is used to sign in to Supabase.
- [ ] **Email confirmation:** check that it is on, under Authentication > Sign In / Providers. The local setup turns it off on purpose.
- [ ] **Real email sender:** connect a custom SMTP service. The built-in sender only reaches members of the Supabase organization and stops at [2 emails an hour](https://supabase.com/docs/guides/auth/auth-smtp), so testers would never get their confirmation email. Set up SPF, DKIM and DMARC for the sending domain.
- [ ] **Redirect addresses:** the site URL and redirect list should hold only the live app and any preview addresses still in use.
- [ ] **Passwords:** set the minimum to at least 8 characters on the server. The sign-up form asks for 8, but the server setting is what counts.
- [ ] **Leaked-password check:** off today, and the advisor warns about it. It needs the [Pro plan](https://supabase.com/docs/guides/auth/password-security). Decide whether to upgrade for the beta. If not, write that down here as an accepted risk.
- [ ] **Email link expiry:** one hour or less.
- [ ] **Anonymous sign-in:** check that it is off.
- [ ] **Encrypted connections:** turn on SSL enforcement, under Database > Settings.
- [ ] **Keys:** the service-role key and `CRON_SECRET` belong only in Vercel's server settings. Replace either one if it was ever pasted into a chat, a log or a commit.

App and database (needs a pull request):

- [ ] **Password reset:** the app has no "Forgot password" flow. A tester who forgets is locked out.
- [ ] **Bot protection:** turn on CAPTCHA in Supabase and add it to the sign-in and sign-up forms in the same release. Turning it on in the dashboard first breaks sign-in.
- [ ] **Photo size limit:** the app checks photo size, but the `meal-photos` bucket has no limit of its own. Add one that matches the app.
- [ ] **`rls_auto_enable`:** take away the public permission to run this helper. It switches on row security for new tables and only works as a database trigger, so this clears an advisor warning rather than closing a known hole. Keep the trigger.
- [ ] **New tables and functions:** Supabase gives signed-out visitors access to new public tables and functions by default. Our migrations take it back each time. Change the default so a forgotten line can't expose anything.

## Do before the beta grows

- [ ] **Backups:** the Free plan has [no downloadable backups](https://supabase.com/docs/guides/platform/backups), and a quiet project may be paused. Move to Pro or schedule a database export. Backups never include photos, so copy the `meal-photos` bucket separately. Practice one restore.
- [ ] **Sign-in limits:** sign-in runs on our server, and Supabase counts [attempts per address](https://supabase.com/docs/guides/auth/rate-limits). Check that a group of testers signing in together isn't blocked, and that one person guessing passwords still is.
- [ ] **Limits on social actions:** review how fast one account can send friend requests, comments, reports and gifts.
- [ ] **Account deletion:** the app has no way to delete an account. Until it does, write down the steps for removing a tester's rows and photos on request.
- [ ] **Second owner:** add another trusted owner to the Supabase organization, so one lost account doesn't lock the project.
- [ ] **Network restrictions:** decide whether direct database connections should be limited to known addresses.

## Already in place

- Every public table has row security on. `cook_blocks`, `content_reports` and `expiration_nudges` have no policies on purpose, so only database functions and the server reach them.
- Signed-out visitors can't read or write any public table. The only app functions they can run are the two behind shared grocery links.
- Tables in the `private` schema don't use row security. That schema isn't part of the public API.
- Every function that runs with raised permissions has a fixed search path.
- The `meal-photos` bucket is private and accepts only JPEG, PNG and WebP.
- The advisor also lists 27 functions that signed-in cooks can run with raised permissions. These are the app's own actions, such as buying, gifting and recycling. A search of the live code found that each one looks up who is calling. Check that whenever one is added.

## Check again on release day

```sh
npx --yes supabase@3.8.0 db lint --linked --schema public,private --fail-on warning
npx --yes supabase@3.8.0 db advisors --linked
npx --yes supabase@3.8.0 test db
```

Then test with two new accounts: one must not see the other's pantry, unposted meals or photos, and a signed-out visitor must see only shared grocery links.
