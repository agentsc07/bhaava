# Putting Bhaava online (Vercel + Turso)

Checked against the Vercel and Turso docs on 29 December 2026. The site is online at https://bhaava-six.vercel.app. Only names of settings are written here, never their values.

## 1. Two accounts
1. **Turso** (the database). Install and sign up; it opens the browser:
   ```
   brew trust --formula libsql/sqld/sqld      # Homebrew asks for these two first
   brew trust --formula tursodatabase/tap/turso
   brew install tursodatabase/tap/turso
   turso auth signup
   ```
2. **Vercel** (the site): vercel.com/signup, then `npx vercel login`.
   - The free Hobby plan runs it. It includes 4 hours of active CPU, 1 million function calls and 100 GB of transfer a month, and Vercel can pause a Hobby team that goes over.
   - Read Vercel's terms before using Hobby for a real paying customer. I could not find a clear yes for commercial use in the pages I read, so treat Pro as the safe choice there.

## 2. The database, in Mumbai
The site is set to run in Mumbai (`bom1` in vercel.json), so keep the database there too.
```
turso db locations                                  # check that aws-ap-south-1 (Mumbai) is listed
turso group create bhaava --location aws-ap-south-1
```
The Turso page I read still calls the location a "three-digit code"; use exactly what `turso db locations` prints.

**With today's shops and recordings (recommended: nothing has to be recorded again).** Stop the local site first, then from `andaaz/web`:
```
sqlite3 data/andaaz.db "vacuum into '/tmp/bhaava.db'"
sqlite3 /tmp/bhaava.db "pragma journal_mode=wal; pragma wal_checkpoint(truncate);"
turso db create bhaava --group bhaava --from-file /tmp/bhaava.db
rm /tmp/bhaava.db*
```
This copy also holds every shop's private link and any voice a shopkeeper has given. Look at what is in it before you send it. The limit is 2 GB.

**Or empty:** `turso db create bhaava --group bhaava`. The site fills it with the sample shops on the first visit, but there are no recordings, so no ad plays until they are made.

Then get the two values for step 3:
```
turso db show bhaava --url            # for DATABASE_URL
turso db tokens create bhaava         # for DATABASE_TOKEN. Full access, never expires by default
```

## 3. The site
From `andaaz/web` (that folder, not the one above it). Git is not needed.
```
npx vercel link                       # make a new project; accept Next.js and the defaults
```
Add each setting with `npx vercel env add NAME production`, or in the dashboard under the project's Settings, Environment Variables. Choose **Secret** for the ones marked (s).

| Name | What it is |
|---|---|
| `SARVAM_API_KEY` (s) | the same one as in your local `.env` |
| `SARVAM_TTS_MODEL` (s) | the same one as in your local `.env` |
| `SARVAM_TTS_FALLBACK_MODEL` (s) | optional: a second voice model if the first is refused |
| `DATABASE_URL` | from step 2 |
| `DATABASE_TOKEN` (s) | from step 2 |
| `CONSOLE_PASSWORD` (s) | opens the console. Make it long: ten guesses are allowed every ten minutes for each address |
| `OPEN_SITE` | `1` = everyone can see the ad, the demo and the share links |
| `SITE_PASSWORD` (s) | instead of `OPEN_SITE`, one password for the whole site. **The ad on other websites, share links and posters then do not work**, because a visitor has no password |

You can set both: then the public pages are open and the two old ones (`/three`, `/ad`) ask for the password. With only `OPEN_SITE=1`, those two answer "This page is not open to everyone".

Limits on spending, all optional: `ANDAAZ_DAILY_CAP` (2000 calls a day for everyone together), `ANDAAZ_VISITOR_CAP` (240 in ten minutes for one address), `ANDAAZ_RECORDING_CAP` (40000 characters a day), and for the sample pages under `/try` alone, `ANDAAZ_TRYING_CAP` (600 calls a day) and `ANDAAZ_TRYER_CAP` (90 in ten minutes for one address). With the site open, anyone can use up a day's calls, so set the daily cap to what you are happy to pay for.

Then put it online:
```
npx vercel --prod
```
A changed setting only counts after another `npx vercel --prod`.

**Use the project's main address** (`something.vercel.app`, shown under Domains), not the long one with random letters printed for each deployment. Vercel's Standard Protection puts a Vercel login on the long ones. If the main address asks for a Vercel login too, open Settings, Deployment Protection and choose Standard Protection.

## 4. Check it (five minutes)
1. The main address opens in a private window without a password.
2. `/console` asks for the console password. `/try/shop`, `/try/join` and `/try/console` open without one.
3. Console, Create, launch something, then copy the code from its places. It now has the real address in it.
4. Open the share link on a phone, and send it to yourself on WhatsApp to see the picture. WhatsApp remembers an old picture for a while.
5. Print one poster **from the hosted console** and scan it. A poster printed from your own computer has a code that opens only there.
6. Place one sample order and watch Results change.

## 5. On agentsc07.github.io
That site is already on the list of allowed websites. Paste this where the ad should appear, with the real address and the launch's own key (the console writes the whole line for you):
```html
<script src="https://YOUR-PROJECT.vercel.app/ad.js" data-campaign="KEY"></script>
```
Add `data-shape="full"`, `"strip"` or `"sound"` for another shape. Without it, it is a card.

If nothing shows up, open the browser's console: the script says whether the website is not on the list, or the launch is not running. A website with its own Content-Security-Policy must allow your address in `script-src`, `connect-src` and `frame-src`. GitHub Pages sets none by itself.

Other websites: Console, Places, "Websites allowed to run it". `www.example.com` and `example.com` are two entries. A change takes about five seconds. When online, take "This computer" off the list, unless you want pages on people's own machines to run the ad.

## What the list of websites can and cannot stop
**Stops:** any ordinary browser from showing the ad inside a website that is not on the list (the browser itself refuses, from our `frame-ancestors` rule). `ad.js` also draws nothing there, and the ad's calls are refused without a note that is only given to a page opened from an allowed place.

**Does not stop:** someone writing a program that pretends to be an allowed website, because everything a program sends can be made up. It also does not stop a link to the ad, or a copy of the share link or poster; those are meant to be passed around. What protects the money there is the caps above, and the budget of each launch.
