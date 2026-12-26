// How a reply is read. Shared by the Chai Adda ad and the ad that asks. Moods come only from words, never from tone of voice.
export const FEELING = {
  asked: "How’s your day been?",
  instructions: "How does the person who gave this reply feel?",
  criteria: {
    cheerful: "Happy, excited, celebrating, out with friends, or had a good day",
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
  decide(p, top) {
    if (p.danger >= 0.3) return "danger";
    // Low on purpose: when grief is likely, sell nothing.
    if (p.grief + p.no_ads + p.danger >= 0.3) return "leave";
    if (top === "unclear") return null;
    if (p[top] >= 0.7) return top;
    // Torn between tired and sad: comfort is the careful choice.
    return p.gentle + p.comfort >= 0.65 ? "comfort" : null;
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

// The ad that asks also lets the viewer turn one suggestion down and hear another.
export const ANSWER = {
  asked: "Do you want to hear about this, or shall I leave you be?",
  instructions: "What does the person who gave this reply want?",
  criteria: {
    yes: PERMISSION.criteria.yes, else: "Does not want this one but asks for something different, or names another thing instead",
    no: "Wants nothing at all: no, not now, leave me, stop, stay quiet, leave the light on", danger: PERMISSION.criteria.danger, unclear: PERMISSION.criteria.unclear,
  },
  decide(p, top) {
    if (p.danger >= 0.3) return "danger";
    if (p.yes >= 0.75) return "yes"; // an offer needs a clear yes
    return top === "no" || (top === "else" && p.else >= 0.5) ? top : null;
  },
};
