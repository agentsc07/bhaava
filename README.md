# Andaaz

**Answer in your language. The ad changes with you. The price doesn't.**

Andaaz is an ad that asks how your day was. Your answer changes its language, voice, light and small talk. The brand approves every word about its product, and only the greeting is written live.

The demo ad is for Chai Adda, an invented tea stall. It opens in English and switches to Hindi or Telugu when you do.

## What happens

1. The ad asks about your day. You talk, type or tap.
2. The stall changes to suit you: Gentle, Cheerful, Straight or Comfort.
3. It asks whether you want the offer. The price stays hidden until you say yes.
4. If you say no, or say nothing, the stall closes and nothing is sold.

## Rules it keeps

- The item, price and hours are the same for everyone, and are checked in every recording.
- Mood comes from words or taps, never from a camera or tone of voice.
- After grief, a crisis or "leave me alone", it never makes an offer.
- Sad replies get approved words only, never live ones.
- A live line cannot mention the product, a price or advice. If it fails a check or is late, an approved line plays.
- Our server does not store or log names, replies or moods. Replies, city and occupation go to Sarvam to be understood. The name never leaves the browser.

## How it works

| Job | What does it |
| --- | --- |
| Hearing the reply and its language | Sarvam speech to text |
| Choosing the mood, topic and yes or no | Sarvam Prism |
| Writing one short reaction | Sarvam 105B, then a word check and a Prism check |
| Speaking | Sarvam's latest TTS model |
| The stall, rain and music | Drawn and played in the browser, with no image, video or music files |

All approved lines are in `web/app/campaign.json`. The Hindi and Telugu lines are drafts until a fluent speaker has checked them.

## Run it

You need Python 3.9 or newer, Node 20.9 or newer, and a Sarvam API key.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env     # then add your key and TTS model ID
python andaaz.py ad en   # record and check the English clips
python andaaz.py ad hi
python andaaz.py ad te
cd web
npm install
npm run build
npm start
```

| Page | What it shows |
| --- | --- |
| http://localhost:3000/demo | The ad inside three invented apps |
| http://localhost:3000/three | Three people, three languages, one offer |
| http://localhost:3000/ad | The ad alone |

The microphone only works on localhost or HTTPS.

## Change a line

1. Edit `web/app/campaign.json`.
2. Record that clip again, for example `python andaaz.py ad te gentle-ask-1`.
3. Run `npm test` in `web`. It checks that every language has every line and that nothing around the offer changes it.

`python andaaz.py lines` makes `out/lines-to-check.html`, with every Hindi and Telugu line beside the English.

## Put it online

Clips are not in Git, so deploy from this computer and not from GitHub.

```bash
cd web
npx vercel login
npx vercel link
npx vercel env add SARVAM_API_KEY production
npx vercel env add SARVAM_TTS_MODEL production
npx vercel env add SITE_PASSWORD production
npx vercel deploy --prod
```

Until `SITE_PASSWORD` is set, the hosted site stays shut. Usage limits (60 requests per visitor in ten minutes, 2,000 a day) are counted separately by each server copy, so also set a spending limit with Sarvam if your account offers one.

## The blind test

`python andaaz.py make en` and `python andaaz.py score en` run an earlier listening test with older performances. It has not been run with enough people to give a result.
