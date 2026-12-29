# The community: setting up the live community service

The pages are static. Accounts, posts, comments and photos live in a Supabase project; codes and the newsletter go out through Resend. Both on their free plans. No key of either may ever be written in this repository: the two values in `src/community/config.js` (project address and publishable key) are the only ones made to be public.

## 1. Supabase project
1. New project, free plan, region Frankfurt (eu-central-1). Keep "Enable Data API" on, expose only the schema `public`.
2. Run the files in `supabase/migrations` in order.
3. Deploy the four functions in `supabase/functions` (photo, account, mail, notify) with the gateway's own session check off: each checks its caller itself.
4. `update app.settings set functions_url = 'https://<project>.supabase.co/functions/v1';`
5. Authentication settings, the same as in `supabase/config.jsonc`:
   - site address `https://aflaak.tv`, no other redirect address; anonymous sign-in off; only email and Google as ways of signing in
   - confirm email on, secure email change on, secure password change on; code of 8 digits, valid 900 seconds
   - password: 10 characters or more, letters and digits
   - app authenticator (TOTP) on for enrolling and checking
   - hooks: before user created = `app.before_signup`, send email = `app.send_code`
   - rate limits: emails 60 an hour, sign-ups and sign-ins 30, code checks 30
   - Google: on, with the public client number from section 2b; nonce check on; no secret is needed, because the browser brings Google's signed answer
6. Storage: the buckets `photos` (public) and `held` (private) are made by the first migration.

## 2. Resend
1. Add the domain `mail.aflaak.tv` (region Ireland) and put its DNS records at the domain's registrar. They are all under `mail.aflaak.tv`, so the mailbox of `aflaak.tv` is not touched.
2. Turn open and click tracking off.
3. Make two segments: readers in Arabic, readers in English.
4. Make a key for sending and contacts, and put it straight into the function secrets of Supabase, never anywhere else: `RESEND_API_KEY`, `RESEND_SEGMENT_AR`, `RESEND_SEGMENT_EN`.

## 2b. Google (free, no billing account)
1. A project in Google Cloud, then "Google Auth Platform": app name AFLAAK, External, home page `https://aflaak.tv`, privacy page `https://aflaak.tv/privacy/`, terms `https://aflaak.tv/community/terms/`, authorised domain `aflaak.tv`. Scopes: only `openid` and the address (nothing sensitive, so no review by Google). Publishing status: In production.
2. A client of the kind "Web application" with one redirect address, exactly `https://aflaak.tv/community/`. The client number is public and goes into `src/community/config.js` (`google`) and into Supabase; the client secret is not used anywhere.
3. The visitor goes to Google's own page and returns to our own address: no script of Google runs on the site, the content security policy stays as it is, and Google's page names aflaak.tv, not the address of the service.

## 3. Before anyone is let in
1. Put the address and publishable key into `src/community/config.js`, build, and run `npm run check`.
2. The owner opens the first account while `signups` is on for a moment, then `update public.profiles set role = 'mod' where handle = '...';` and turns on the second step in the settings of the account. Moderation stays shut without it.
3. Try on the live service: a wrong code, a new password, a photo with a place in it (the published file must have none), a report, a removal, erasing an account.
4. `select * from pg_policies where schemaname = 'public';` and the security advisor of the project: no table without row rules.
5. The owner reads and approves the rules, the terms and the privacy page (`src/community/law.js`).
6. Open: the switch "New accounts can be opened" on the moderation page. The newsletter has a switch of its own; its first run only marks what is already published and sends nothing.

## Good to know
- Limits of the free plans (read December 2026): 500 MB of database, 1 GB of photos, 5 GB of traffic and 5 GB of cached traffic a month, 50,000 members a month; 100 code messages a day and 3,000 a month; 1,000 newsletter readers. Beyond them things stop, they do not cost. The moderation page shows the main ones.
- No backups on the free plan. Export the tables by hand now and then: `supabase db dump --data-only`.
- A free project rests after a week with no use. Look at the community once a week, or restore it in the dashboard.
- Everything a member writes appears at once. The moderation page shows the newest first; hiding and showing again is one press. What several members report hides itself (switch: "Hide what several members report").
- A photo that was hidden or removed leaves within seconds, but can stay in the delivery cache for up to an hour at its exact address.
- Shutting quickly: the switches on the moderation page, or an empty `url` in `src/community/config.js`, which takes the community off the site.

## Tests
`npx supabase start` in this folder, then `node tests/rules.test.mjs`, `node tests/files.test.mjs`, `node tests/client.test.mjs`. For Google: `sh tests/google.sh`, then `node tests/google.test.mjs` (as root, it stands in for Google on port 443). They empty the local copy, never point them at the live project. The functions need `supabase/functions/.env` made from `tests/env.example`.
