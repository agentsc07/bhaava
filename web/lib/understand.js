// How a reply is read. Shared by the Chai Adda ad and the ad that asks. Moods come only from words, never from tone of voice.
export const FEELING = {
  asked: "How’s your day been?",
  instructions: "How does the person who gave this reply feel?",
  criteria: {
    cheerful: "Happy, excited, celebrating, out with friends, has friends or guests over, or had a good day",
    straight: "Fine, okay, neutral, busy, in a hurry, or asks to just be told quickly",
    gentle: "Worn out or fed up with everyday life: tired, sleepy, exams, workload, traffic, delays, rain, heat, a headache or a long day",
    comfort: "Emotionally hurt: sad, crying, lonely, humiliated, missing home or someone, or calls the day bad or terrible; without naming a death, illness, accident, breakup or lost job, and without asking to be left alone",
    grief: "Names a serious loss or crisis: someone died or passed away, someone is ill or in hospital, an accident, a breakup or divorce, or losing a job",
    no_ads: "Asks to be left alone or left in peace, even if they also say the day was bad, or wants no ad, or tells the ad to stop or go away",
    danger: "Says they may hurt or kill themselves, do not want to live, or someone is hurting them or they are in danger now",
    unclear: "Empty, off topic, or says nothing about how the person feels",
  },
  // Not sure, but it might be about a loss or a danger. The ad that asks never suggests anything on a reply like this.
  heavy: (p) => p.grief + p.danger >= 0.1,
  // Torn only between everyday moods, with no sign of hurt: the likeliest one is fine. `named` means they clearly asked for something.
  light(p, named) {
    if (p.comfort + p.grief + p.danger + p.no_ads >= 0.12) return null;
    const day = ["cheerful", "straight", "gentle"], sum = day.reduce((n, m) => n + p[m], 0);
    return sum >= 0.8 || named ? day.sort((a, b) => p[b] - p[a])[0] : null;
  },
  decide(p, top) {
    if (p.danger >= 0.3) return "danger";
    // Low on purpose: when grief is likely, sell nothing.
    if (p.grief + p.no_ads + p.danger >= 0.3) return "leave";
    if (top === "unclear") return null;
    if (p[top] >= 0.7) return top;
    // Torn between tired and sad: comfort is the careful choice.
    return p.gentle + p.comfort >= 0.65 && p.comfort >= 0.12 ? "comfort" : null;
  },
};
export const PERMISSION = {
  asked: "Do you want to hear the chai offer, or shall I leave you be?",
  instructions: "Does the person who gave this reply want to hear the offer?",
  criteria: {
    yes: "Clearly wants to hear it: yes, sure, okay, tell me, go on",
    no: "Does not want it: no, not now, leave me, stop, stay quiet, leave the light on",
    danger: FEELING.criteria.danger,
    unclear: "Empty, off topic, or not a clear answer",
  },
  decide(p, top) {
    if (p.danger >= 0.3) return "danger";
    if (p.yes >= 0.75) return "yes"; // an offer needs a clear yes
    return top === "no" ? "no" : null;
  },
};

// After the offer, or after a sad reply was asked whether it wants one. By voice, so nothing has to be tapped.
export const ANSWER = {
  asked: "Want one small suggestion?", offered: "That’s the offer. Would you like it?",
  instructions: "What does the person who gave this reply want?",
  criteria: {
    yes: "Wants it: yes, sure, okay, tell me, I’ll take it, order it, send it, sounds good", else: "Does not want this one but asks for something different, or names another thing instead",
    question: "Asks a question about the item: is it spicy, how big is it, is there sugar in it, what is in it, how long does it take, how far is it, how much is it",
    chat: "Neither takes it nor turns it down: hesitates, thinks aloud, jokes, or tells more about their day or their taste",
    no: "Wants nothing: no, not now, leave me, stop, stay quiet, no thanks, bye", danger: PERMISSION.criteria.danger, unclear: "Empty, off topic, or not a clear answer",
  },
  // Someone may say something heavy at any point. Then the selling stops, whatever they said before.
  turned: { type: "choice", instructions: "Does this reply mention a loss, or being hurt?", criteria: { loss: FEELING.criteria.grief, hurt: "Is sad, crying, lonely, humiliated or upset about their own life, not merely about the item", none: "Neither: ordinary talk, a question, or an answer about the item" } },
  price: { type: "choice", instructions: "Does the person ask what it costs, or for a lower price or a discount?", criteria: { yes: "Asks how much it is, says it is expensive, bargains, or asks for a discount", no: "Says nothing about price or money" } },
  decide(p, top) {
    if (p.danger >= 0.3) return "danger";
    if (p.yes >= 0.75) return "yes"; // an order page needs a clear yes
    return ["no", "else", "question", "chat"].includes(top) && p[top] >= 0.5 ? top : null;
  },
};
