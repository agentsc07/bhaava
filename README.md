# Bhaava

**The feeling behind the words.** (भाव, said “bhaa-va”)

**Ads guess who you are. Ours asks how you are.**

You are reading the news or playing music. An ad asks how your day is going, then a shopkeeper answers with one thing that fits, from an open shop near you, in English, Hindi or Telugu. There is no tracking and no browsing history.

This is a working prototype. The listening, choosing, writing and voices run on Sarvam's models. The brands, shops, products, prices and websites are invented, and nothing can be bought.

## What happens

1. The ad opens with a recorded question that suits the kind of page and the time of day. One tap starts it, and it is silent until then.
2. You talk, type or tap. It need not be about food.
3. The stall becomes the shop that suits you. The shopkeeper reacts to what you said, names one product and asks if you want to hear more.
4. Say yes and you get the price, the shop and the distance, in words the brand approved. Say no, or nothing, and the stall closes.

## Pages

| Page | Who it is for |
| --- | --- |
| `/` | Anyone: what Bhaava is, with a stall you can answer |
| `/demo` | Websites: the ad inside four invented sites (music, stories, video, news) |
| `/ask` | Viewers: the ad itself, as it sits in the frame on a website |
| `/market` | Viewers: the invented food app's page that "Open in the app" leads to |
| `/console` | Brands: templates, products, words, campaigns, results and Pause |
| `/join` | Shopkeepers: join a brand from its invite link or QR code, and turn a photo or description of the shop into a drawn stall |
| `/shop` | Shopkeepers: lend a voice, choose your own words, delete it all. Each shop's private link is in the console |
| `/ad`, `/three` | The original Chai Adda ad, and three people hearing the same offer |

## Rules the server enforces

- **A draft never plays.** A recording is named after its exact words, price, shop and voice. Change any of them and the old clip stops matching, so the product goes off air until the new clips are approved, recorded and heard back correctly in all three languages.
- **The price is the same for everyone** and leaves the server only after a yes.
- **What fits decides, not who paid.** Budget only decides whether a product is on the list. The nearest open shop is used, and ties go to the shop shown least.
- **Grief, danger and "leave me alone" never lead to an offer.** A sad reply is comforted first, never chooses the product, and hears an offer only after a yes.
- **Nothing is suggested on a guess.** If the feeling is unclear, if it might be about a loss, or if no product clearly fits, the ad asks once more and then closes kindly. A reply that fails never leads to an offer.
- **No open shop, no ad.** One sample shop in each area is open all night.
- **A shop that joins stays silent until the brand approves it** and all its lines have been recorded and checked. The shopkeeper picks from the brand’s products but cannot change a price or a word.
- **Stalls are only ever made of our own drawn pieces.** The model answers multiple-choice questions, so it can return nothing but the names of pieces.
- **No health claims.** If someone mentions an allergy or illness, the ad points to the label.
- Only the shopkeeper's one-line reaction is written live. It cannot mention a product, price or advice, and may use only the pet names that shopkeeper kept. If it fails a check or is late, an approved line plays.

## Privacy

| What | Where it goes |
| --- | --- |
| What you say or type | To Sarvam to be understood, then dropped. We do not store or log it. Between steps it travels sealed in your own browser, for up to five minutes |
| Your location | Nowhere. The browser works out distances itself and sends only your area and the order of the shops |
| Your area | Remembered in your browser if you change it |
| A shop’s photo | Asked for first, shrunk in the phone (which also removes its hidden location), read once by Sarvam and never stored by us. People in it are ignored |
| A shop’s place | Only if the shopkeeper taps to share it, to work out distances |
| What we store | Counts: heard, answered, said yes, opened, by product, shop, language and kind of site. No moods |
| What brands see | Those counts, and what people asked for that nobody sells, from a short fixed list, once five people have asked |
| Shopkeepers | The time of consent, the words they kept, and ad lines made with their voice. Sarvam keeps the voice copies and their source clips until the shopkeeper deletes them |

Sarvam has its own data retention setting. Check it before real people use this.

## What does what

| Job | How |
| --- | --- |
| Hearing the reply and its language | Sarvam speech to text |
| Mood, best product, reason and drawing, in one call | Sarvam Prism |
| Choosing a stall’s pieces | Clef for a photo, Sarvam Prism for a description |
| One short reaction | Sarvam 105B, then a word check and a Prism check |
| Speaking | Sarvam's latest TTS model, or a clone of the shopkeeper's own voice |
| Stalls, street, music and sounds | Drawn and played in the browser, with no image or audio files |
| Data, recordings, counts and usage caps | One libSQL database: a file on your computer, or a hosted one |

## Run it

You need Node 20.9 or newer, Python 3.9 or newer, and a Sarvam API key.

```bash
cp .env.example .env     # then add your key and TTS model ID
cd web
npm install
npm run record           # records and checks about 540 sample lines, roughly Rs 75 of credit
npm run build
set -a; source ../.env; set +a
npm start                # http://localhost:3000
```

The original ad at `/ad` has its own clips: `python andaaz.py ad en`, then `hi` and `te`, after installing `requirements.txt`.

The microphone only works on localhost or HTTPS. `npm test` checks the rules above that can be checked without calling Sarvam. `npm run lines` writes `out/new-lines-to-check.html`: **all Hindi and Telugu is a draft until a fluent speaker has checked it.**

## Put it online

A hosted copy needs a database that survives a restart, for example [Turso](https://turso.tech). The recordings live in it too, so nothing has to be recorded again:

```bash
turso db create andaaz --from-file web/data/andaaz.db
cd web
npx vercel login
npx vercel link
npx vercel env add SARVAM_API_KEY production
npx vercel env add SARVAM_TTS_MODEL production
npx vercel env add SITE_PASSWORD production      # opens the site
npx vercel env add CONSOLE_PASSWORD production   # opens the brand console
npx vercel env add DATABASE_URL production
npx vercel env add DATABASE_TOKEN production
npx vercel deploy --prod
```

Deploy from this computer, not from GitHub, because the original ad's clips are not in Git. Without both passwords the hosted site and console stay shut.

Usage caps are shared by every copy of the server: 120 requests per visitor in ten minutes, 2,000 ad requests a day, and daily limits on recording, cloning, reading price lists and joining shops. Sarvam’s own limits also apply: its pay-as-you-go plan allows 120 decisions a minute, and each answer in the ad uses one or more.

The `/join` page opens without the site password, because the invite link is its own key. It opens nothing else, and making a new link ends the old one. The cost per 1,000 ads in the console is an estimate from Sarvam's listed prices.
