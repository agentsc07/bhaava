# Andaaz

A voice ad that asks how you are, then changes how it speaks. The brand, price and end date never change.

This folder holds the first step: a blind test of whether people can hear the four performances apart.

## Set up

Needs Python 3.9 or newer.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Open `.env` and add your Sarvam API key and the model ID from the Beta Testers email.

## Run the test

```bash
python andaaz.py check   # one short clip, proves the key works
python andaaz.py make en # 8 clips, each checked for brand, price and date
```

Use `te` for Telugu or `hi` for Hindi in place of `en`.

1. Send `out/en/listen.html` to five people who don't know the idea. It opens on a phone or a laptop.
2. Paste each person's code into `results.en.txt`, one per line. Use only one code per person, even if someone does it twice.
3. Run `python andaaz.py score en`.

| Correct, out of 40 | Decision |
| --- | --- |
| 24 or more | Build it |
| 16 to 23 | Drop the most confused performance and test again |
| 15 or fewer | Change direction |

Guessing gets about 10.

## Run the ad

Needs Node 20.9 or newer and the same `.env`. Clips are not in the repo, so make them first.

```bash
python andaaz.py ad      # records and checks every line in web/app/campaign.json
cd web
npm install
npm run build
npm start
```

- http://localhost:3000/demo shows the ad inside three invented apps
- http://localhost:3000/ad is the ad alone

Change a line in `campaign.json`, then run `python andaaz.py ad gentle-ask-1` to record just that clip. The microphone only works on localhost or HTTPS.

## Keep private

`.env`, `out/` and `results.*.txt` are never committed. In public, call the voice "Sarvam's latest TTS model". Don't share its ID or the preview link.
