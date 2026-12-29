<div align="center">

# Bhaava &nbsp;भाव

### Ads guess who you are. Ours asks how you are.

A voice ad that holds a short conversation, understands how you feel, and then suggests one thing that suits the moment, from an open shop near you. It works in English, Hindi, Telugu, Tamil and Kannada.

**[Try the live demo](https://askbhaava.vercel.app)** · Film: coming today · [Features](#features) · [How it works](#how-it-works) · [Run it yourself](#run-it-yourself)

<img src="docs/ad.gif" width="270" alt="A stall asks how the evening is going. After good news in Telugu, the sign turns to గులాబ్ మిఠాయి ఘర్, the street goes bright pink, and the price board shows a box of kaju katli at 230 rupees, down from 260."> &nbsp; <img src="docs/ad.png" width="270" alt="The same ad after a tired reply in English: a grocery stall at night, Lakshmi Stores, offering dal makhani for 89 rupees.">

</div>

## The idea

We see advertisements every day, and most of them are repetitive, irrelevant and tiring. They guess who we are from the apps we use and the things we search for, but they have no idea how we are feeling at the moment they appear.

The shopkeeper on your street does it differently. They ask how your day has been, listen, and only then suggest something. **Bhaava** (भाव, the Sanskrit word for the feeling behind the words) brings that manner to advertising.

Here is one ad, from start to finish:

> **Shopkeeper:** How has your evening been?
> **You:** Long day, I can't cook tonight.
> **Shopkeeper:** Tired and no cooking? Then wait, see this. *Dal makhani, eighty-nine rupees, from Lakshmi Stores.*
> **You:** Anything sweet?
> **Shopkeeper:** Sure, then look at this one…

As you speak, the stall on the screen changes with you: its colours, weather, signboard, language and voice. If you say yes, the shop receives the order. If you say no, it closes kindly. If you are grieving, it does not sell to you at all.

**It needs no tracking and no browsing history, because it asks.** The same system serves an app with a very large catalogue or a single tea stall.

| | |
| --- | --- |
| <img src="docs/four-people.jpg" alt="Four phones side by side: a Telugu, a Hindi and a Tamil reply each get a different shop, colour and offer. The fourth, after a death in the family, is almost dark and sells nothing."><br>**One ad break, four people.** Each gets a different shop, mood and language, and the person who is grieving is sold nothing. | <img src="docs/how-it-chose.jpg" alt="The ad beside a paper slip that lists what it heard, the mood, the best products with scores, the shop, the price and the time taken."><br>**“How it chose.”** The demo shows the real values behind every choice. |
| <img src="docs/create.jpg" alt="The console's Create page: a large live stall, six goals, and fifteen kinds of shop."><br>**The brand console.** A seller begins with what they want to achieve. | <img src="docs/shop.jpg" alt="The shopkeeper's page in Telugu: their own stall, with 79 rupees on its board and the old 89 crossed out, beside one large button for speaking a change."><br>**The shopkeeper's page.** A price changes by speaking, and the stall shows it. |

## Features

### For the person hearing the ad
- **A real conversation.** Speak, type, or keep it silent. You can ask a question, joke, ask for something else or say no, and it follows what was said earlier in the same ad.
- **Five languages.** It opens in English and switches when you do, including Hindi, Telugu, Tamil or Kannada typed in English letters. The voice, signboard, price board and buttons all change together.
- **A mood you can see.** The colours, weather, street and voice change to suit a tired, happy, busy or sad reply.
- **A greeting that changes.** The hello is written fresh for the time, the weather and the kind of page you are on.
- **The right shop.** It looks for the nearest open shop that has what fits. If the first shop does not have it, the shopkeeper sends you next door.
- **Discounts without asking.** If one applies, you are told, and you are told why.
- **Care before selling.** Sadness is comforted first, and nothing is offered until you agree. Grief or “leave me alone” ends the ad. If someone may be in danger, help numbers are shown instead.

### For shopkeepers
- **Run the shop by voice.** Say “Dal makhani is 79 till 9 tonight”. The page reads the change back and does nothing until you say yes.
- **Join from a phone.** Open the brand's invite link or QR code, then photograph or describe the shop. A drawn stall builds itself piece by piece, and any piece can be swapped.
- **Your own voice, if you want.** With recorded consent, the ad can speak in a clone of your voice. One button deletes it.
- **Orders as they arrive,** announced aloud, with one button for “Ready”.
- **Bring a neighbour,** and both shops get free yeses.

### For brands and apps
- **Launch in six questions,** with sensible answers already filled in from the goal you choose.
- **One campaign, everywhere:** a line of code for a website, a share link, a printable poster with a QR code, and a sound-only version.
- **Your look.** Fifteen kinds of shop, with changeable parts, streets and shopkeepers, and your own logo and colours.
- **Rules you control:** prices, lowest price, discounts, budget, hours, distance, languages, and words that must never be said.
- **Try a customer.** Type anything a customer might say and see what the ad would offer, and why.
- **Direct the voice.** Describe how a line should feel, hear three takes and keep one.
- **Catalogues of any size,** typed, read from a photographed price list, or uploaded as a spreadsheet.
- **Results that explain themselves:** who was helped, what was ordered, what people asked for that nobody sells, and what to do next.

## How it works

```mermaid
flowchart LR
  A["You speak"] --> B["Saaras<br/>words and language"]
  B --> C["Prism<br/>mood, reason, need"]
  C -->|grief, danger, no| X["Closes kindly<br/>nothing sold"]
  C --> D["Our code<br/>in stock, open, near,<br/>in budget, already checked"]
  D --> E["Prism<br/>what fits best"]
  E --> F["Our code<br/>nearest shop, one fair discount"]
  F --> G["Sarvam 105B<br/>reaction, then checked"]
  G --> H["Sarvam's latest TTS model<br/>says it with feeling"]
  H --> I["Approved offer<br/>recorded and heard back<br/>ahead of time"]
  F --> I
  I --> J["Yes: the shop gets the order"]
```

1. **Mood comes only from your words.** How loudly or quickly you speak only changes how the answer is spoken.
2. **Code decides what is possible.** An item must be in stock, nearby, within budget, and sold by a shop that is open.
3. **Prism decides what fits.** With a small catalogue, this happens in the same call as reading the mood. A large one is first narrowed down to eight items. Who paid more never matters.
4. **Code chooses the shop and the price,** using the same rules for everyone.
5. **If nothing fits, it says so.** It asks once more, then shows three things you could tap, with their prices.

### Built on Sarvam

| Job | Sarvam product |
| --- | --- |
| Hearing the reply and recognising its language | Saaras |
| Understanding mood, reason and need, choosing the product, and checking live lines | Prism |
| Writing the hello, the reactions and the small talk, and turning a shopkeeper's sentence into a change | Sarvam 105B |
| Speaking, in every mood and language | Sarvam's latest TTS model, or a clone of the shopkeeper's voice |
| Reading a photo of a shop | Clef |
| Reading a printed price list | Document AI |

The stalls, streets, music and sounds are drawn and played by our own code. No images are generated.

### What can change, and what cannot

| Fixed by the owner | Free to change for each person |
| --- | --- |
| Product, price, offer words, facts, words never to say | Hello, small talk, mood, voice, language, street, weather |

**The offer never changes. Everything around it does.** Every offer, price, discount and health answer is an approved line. It is recorded ahead of time and played back to speech recognition, and it cannot go on air unless the price is heard correctly. Lines written live are checked by fixed rules and by Prism, and a recorded line is used if one fails or is late.

Nobody can switch on these three things: selling to someone in grief or danger, a price that depends on mood or on who someone is, or a discount without a stated reason.

## How we tested it

| Test | Result |
| --- | --- |
| Everyday, sad and grieving replies, in five languages (`npm run replies`) | 22 of 22 ended where they should |
| Whole conversations after an offer (`npm run talks`) | 12 of 12 |
| Grief, danger, “leave me alone”, vague and gibberish replies | None of 30 led straight to an offer |
| Choosing from one lakh invented items (`web/scripts/lakh.mjs`) | 0.25 seconds in the middle of the runs, 1.3 seconds at the slowest |
| Rules that need no Sarvam call (`npm test`) | 112 of 112 |

These used typed replies and real Sarvam calls. Speech was tried separately, mostly with AI voices.

## Run it yourself

You need Node 20.9 or newer and a Sarvam API key.

```bash
cp .env.example .env                         # add your key and TTS model ID
cd web && npm install
ANDAAZ_RECORDING_CAP=100000 npm run record   # makes and checks about 1,560 spoken lines, once
npm run build
set -a; . ../.env; set +a; npm start         # http://localhost:3000
```

Recording uses about 80,000 characters of Sarvam credit. If it stops, run it again, because finished lines are kept. The microphone works only on localhost or HTTPS. To put it online, follow [docs/hosting.md](docs/hosting.md).

### Pages

| Page | What it is |
| --- | --- |
| `/` | The home page, with the ad running on it |
| `/demo` | The ad inside four invented sites, with “How it chose” beside it |
| `/wall` | One ad break, heard by four people |
| `/try/shop`, `/try/join`, `/try/console` | Try the shop page, draw your own stall, or look around the console. Nothing is saved |
| `/console` | The brand console, behind a password |
| `/shop`, `/join` | The shopkeeper's page and the way to join, opened by a private link |

### Project structure

```
docs/            pictures, and how to host it
web/
  app/           pages and API routes (Next.js)
    ask/         the ad itself
    scene/       the drawn stalls, streets, shopkeepers and moods
    console/     the brand console
    shop/ join/  the shopkeeper's pages
    try/         the versions anyone can open
    api/         listening, choosing, writing and speaking
  lib/           choosing, prices, recording, budgets and the database
  public/ad.js   the one line a website adds
  scripts/       recording, and tests that use real Sarvam calls
  test/          unit tests
```

## Privacy

- **What you say** goes to Sarvam to be understood. We never store or log it. The last few lines travel sealed in your own browser, for up to five minutes.
- **Your location** stays in your browser, which works out the distances itself.
- **An order** holds the shop, product, price, discount, language and time. It has no name, phone number, address or mood.
- **Owners see counts only,** never moods or replies. A website that shows the ad receives neither.
- **“Remember me here”** keeps one product and one shop in that browser. One tap forgets it.
- **A shop's photo** is read once, with permission, and we do not store it.

Sarvam has its own data retention setting, which should be checked before real customers use this.

## What is not finished

This is a working prototype. Every brand, shop, product and price in it is invented, orders are samples, and nobody is charged.

- There are no payments or deliveries. Sharing income with websites is a plan.
- The Hindi, Telugu, Tamil and Kannada lines are drafts until fluent speakers have checked them.
- The shopkeeper's pages are in English, Hindi and Telugu only.
- It has not been tested with a crowd or in a noisy room.
- Use is capped each day. Our Sarvam plan allows 120 decisions a minute, and every answer needs at least one.
