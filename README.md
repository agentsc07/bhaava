# Bhaava

**An ad that asks how your day is, then answers with one thing that fits, from an open shop near you.**

Bhaava (भाव, said “bhaa-va”) is Sanskrit for the feeling behind the words. *Ads guess who you are. Ours asks how you are.*

<img src="docs/ad.png" width="260" alt="A drawn grocery stall at dusk in the rain. Its price board reads 89 rupees, dal makhani, ready in five minutes, Lakshmi Stores, 500 metres away.">

**Live link:** not online yet. [HOSTING.md](HOSTING.md) has the steps.

You say “Long day, I can’t cook tonight.” The stall turns into the nearest open shop that has something for that. The shopkeeper says hello in fresh words each time, reacts to what you said, and offers dal makhani for ₹89. Say yes and the shop gets the order. Ask, joke or hesitate, and it talks back. Say no, and it closes kindly. It works in English, Hindi, Telugu and Tamil, with no tracking and no browsing history.

This is a working prototype. The listening, choosing, writing and voices run on Sarvam's models. The brands, shops, products and websites are invented, orders are samples, and nobody is charged.

## Run it

You need Node 20.9 or newer and a Sarvam API key.

```bash
cp .env.example .env     # add your key and TTS model ID
cd web && npm install
npm run record           # makes and checks the spoken lines, once
npm run build
set -a; . ../.env; set +a; npm start      # http://localhost:3000
```

The microphone works only on localhost or HTTPS.

## Which Sarvam product does what

| Job | Product |
| --- | --- |
| Hearing the reply, and its language | Saaras speech to text |
| Mood, reason, need, best product and drawing, in one call | Prism |
| Reading a shop's photo or a price list | Clef |
| The hello, the reaction and the small talk around an offer, and turning a shopkeeper's sentence into a change | Sarvam 105B |
| Every voice | Sarvam's latest TTS model, or a clone of the shopkeeper's own voice |

Stalls, street, music and sounds are drawn and played by our own code. No image is generated.

## How it chooses

1. **Mood and reason come only from the words.** Loudness and speed only change how loud and fast the answer is.
2. **Grief, danger or “leave me alone” ends the ad.** Nothing is sold. A sad reply is comforted first, then asked.
3. **Code keeps what is possible:** in stock, open, in reach, within budget, and already recorded and checked.
4. **Prism picks what fits**, from at most eight things. A large catalogue is narrowed first by what people need. Who paid more never matters.
5. **Code picks the nearest open shop.** If that shop has nothing that fits, it may send you to one shop next door.
6. **Time and weather there help** choose between things that suit what was said.
7. **If nothing fits, it says so.** If the reply was unclear, it asks once more and then closes.

The “How it chose” panel on `/demo` shows these steps with the real values from each reply.

## What is written live, and what is not

The hello, reactions and answers in a conversation are written as they are needed, then checked twice: by fixed rules and by Prism. They may not mention money, health claims or anything the owner did not approve. **The offer, its price, any discount and all health answers are always approved, recorded lines.** A sad reply is answered only with approved lines. If a live line is late or fails a check, a recorded one is used.

## What the owner decides

| The owner | The ad, inside those limits | Nobody can switch on |
| --- | --- | --- |
| Products, prices, lowest price | Which product fits | Selling to someone in grief or danger |
| Discounts: last hour, too much stock, first order, regulars, buying more, weather | Which one applies: the best for the customer | A price that depends on mood or on who someone is |
| Budget, daily limit, hours, reach, languages, moods, voice, words never to say | Language, mood and nearest shop | Hiding why there is a discount |

**The same rules for everyone.** Every discount has a reason that is said aloud, only one applies at a time, and it never goes below the lowest price. The owner pays only when someone says yes. A shopkeeper can change prices, stock and hours by speaking; nothing changes until they say yes to what is read back.

**A draft never plays.** Each recording is tied to its exact words, price, shop and voice. Change one and the item goes off air until the new line has been recorded and heard back correctly.

## Pages

| Page | For |
| --- | --- |
| `/demo`, `/wall` | Seeing it: four invented sites, and one ad break heard by four people |
| `/ask`, `/market` | Viewers: the ad, and the invented food app a yes leads to |
| `/console` | Brands and apps: create and launch, shops, results |
| `/shop`, `/join` | Shopkeepers: today's orders, changes by voice, their own voice, joining a brand |
| `/ad.js`, `/s/…`, `/poster` | One launch in every place: websites, share links, printed posters |
| `/ad`, `/three` | The first version, for one tea stall |

## Privacy

| What | Where it goes |
| --- | --- |
| What you say or type | To Sarvam to be understood, then dropped. We never store or log it. Between turns it travels sealed in your own browser, for up to five minutes |
| Your location | Nowhere. Your browser works out the distances and sends only the area and the order of the shops |
| “Remember me here” | One product and shop, kept in that browser only. One tap forgets it |
| An order | Shop, product, price, discount, language and time. No name, phone, address or mood |
| What owners see | Counts: helped, heard, yes, opened, ordered. No moods. What people asked for and nobody sells shows only after five people have asked |
| A shop's photo | Asked for first, read once and never stored by us. People in it are ignored |
| A website showing the ad | It gets no replies, moods or words |
| The hello | Knows only the kind of page, the title playing there, the time, and the weather in the chosen area. Nothing about you |
| Weather | Our server asks Open-Meteo about the shop's area, never about you |

Sarvam has its own data retention setting. Check it before real people use this.

## Not finished

- No payments, delivery, or real sharing of money with websites. That share is a plan.
- Hindi, Telugu and Tamil lines are drafts until fluent speakers check them (`npm run lines` writes the list).
- Not tested with a crowd, a noisy room or many phones. Our tests used typed and AI-spoken replies.
- Usage is capped, and Sarvam's plan allows 120 decisions a minute. Each answer uses at least one.

`npm test` checks the rules that need no Sarvam call.
