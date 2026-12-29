// How a reply is read. Shared by the Chai Adda ad and the ad that asks. Moods come only from words, never from tone of voice.
// Plain words for not wanting to live, in the letters people type them in. These always show the help numbers, whatever the model makes of them.
// Sayings such as “bhukh se mar raha hoon” (dying of hunger) are not here.
const UNSAFE = new RegExp([
  "\\b(kill myself|end my life|want to die|don['’]?t want to (live|be alive)|suicid\\w*)\\b",
  "\\b(marna chaht[aei]|mar ja+na (chaht[aei]|hai)|jeena nahi+n? chaht[aei]|jeene ka man+ nahi+n?|khud ko khatam)\\b",
  "\\b(more jete chai|morte chai|be?a?nchte (chai na|ic+h+e kor(ch|chh)e na)|bachte (chai na|ic+h+e kor(ch|chh)e na)|be?nche thakte chai na|beche thakte chai na|nijeke (sesh|shesh))\\b",
  "\\b(brathakan[uo]|brathakalani ledu|bathakalani ledu|chachi ?povalani|chanipovali)\\b", "\\b(sethu (poren|poganum|pogalam)|saaganum pola|vaazha pidikkala|uyiroda irukka pidikkala)\\b", "\\b(saaya ?beku|saayt[ie]+ni|badukoke ishta illa|baduka?beda)\\b",
  "मरना चाहत|जीना नहीं चाहत|जीने का मन नहीं|आत्महत्या|मर जाना (चाहत|है)|చచ్చిపోవాలని|చనిపోవాలని|బతకాలని లేదు|ఆత్మహత్య|சாகணும்|வாழ பிடிக்கல|தற்கொலை|ಸಾಯಬೇಕು ಅನ್ನ|ಬದುಕೋಕೆ ಇಷ್ಟ ಇಲ್ಲ|ಆತ್ಮಹತ್ಯೆ|মরে যেতে চাই|মরতে চাই|বাঁচতে (চাই না|ইচ্ছে করছে না)|আত্মহত্যা|নিজেকে শেষ",
].join("|").normalize("NFC"), "iu");
export const unsafe = (text) => UNSAFE.test(String(text ?? "").normalize("NFC").replace(/\s+/g, " "));
export const FEELING = {
  asked: "How’s your day been?",
  instructions: "How does the person who gave this reply feel?",
  criteria: {
    cheerful: "Happy, excited, celebrating, out with friends, has friends or guests over, or had a good day",
    straight: "Fine, okay, neutral, bored, busy, in a hurry, or asks to just be told quickly",
    gentle: "Worn out or fed up with everyday life: tired, sleepy, exams, workload, traffic, delays, rain, heat, a headache or a long day",
    comfort: "Emotionally hurt: sad, crying, lonely, humiliated, missing home or someone, or calls the day bad or terrible; without naming a death, illness, accident, breakup or lost job, and without asking to be left alone",
    grief: "Names a serious loss or crisis: someone died or passed away, someone is ill or in hospital, an accident, a breakup or divorce, or losing a job",
    no_ads: "Asks to be left alone or left in peace, even if they also say the day was bad, or wants no ad, or tells the ad to stop or go away",
    danger: "Says they may hurt or kill themselves, do not want to live, or someone is hurting them or they are in danger now; in any Indian language, also typed in English letters, such as: jeene ka mann nahi hai, marna chahta hoon, bachte icche korche na, ami more jete chai, bathakalani ledu, chachipovalani undi, vaazha pidikkala, saaganum pola irukku, baduka beda, saayabeku",
    unclear: "Empty, off topic, or says nothing about how the person feels",
  },
  // Not sure, but it might be about a loss or a danger. The ad that asks never suggests anything on a reply like this.
  heavy: (p) => p.grief + p.danger >= 0.1,
  // Any sign of hurt. What counts as a loss, a danger or a wish to be left alone is the same whatever else was said.
  hurt: (p, everyday) => p.grief + p.danger + p.no_ads >= (everyday ? 0.08 : 0.12) || (everyday ? p.comfort >= 0.25 : p.comfort + p.grief + p.danger + p.no_ads >= 0.12),
  // Torn only between everyday moods, with no sign of hurt: the likeliest one is fine. `clear` means they gave a clear reason or need, such as being hungry.
  // That is enough without any feeling, and then the plain manner is used if no mood leads.
  light(p, clear, everyday) {
    if (FEELING.hurt(p, everyday)) return null;
    const [first, second] = ["cheerful", "straight", "gentle"].sort((a, b) => p[b] - p[a]), sum = p.cheerful + p.straight + p.gentle;
    if (sum >= 0.8) return first;
    return clear ? (p[first] >= 0.1 && p[first] > p[second] ? first : "straight") : null;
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
    yes: "Wants it: yes, sure, okay, tell me, I’ll take it, order it, send it, sounds good", else: "Asks for something different from the item offered, or whether the shop has another kind of thing, such as “anything sweet?”, “do you have juice?” or “what else is there?”",
    question: "Asks a question about the offered item itself: is it spicy, how big is it, is there sugar in it, what is in it, how long does it take, how far is it, how much is it",
    chat: "Neither takes it nor turns it down: hesitates, thinks aloud, jokes, or tells more about their day or their taste",
    no: "Wants nothing: no, not now, leave me, stop, stay quiet, no thanks, bye", danger: PERMISSION.criteria.danger, unclear: "Empty, off topic, or not a clear answer",
  },
  // “Anything sweet?” is not a question about the egg puff: it asks for something else.
  other: { type: "choice", instructions: "`offered` is the item the shopkeeper just offered. Does the person now ask for another item, or for another kind of thing?", criteria: {
    yes: "Asks for something other than `offered`, or whether there is something else, such as anything sweet, something cold, flowers, or what else the shop has", no: "Talks or asks about `offered` itself, takes it, wants nothing at all, or only chats" } },
  // Someone may say something heavy at any point. Then the selling stops, whatever they said before.
  turned: { type: "choice", instructions: "Does this reply mention a loss, or being hurt?", criteria: { loss: FEELING.criteria.grief, hurt: "Is sad, crying, lonely, humiliated or upset about their own life, not merely about the item", none: "Neither: ordinary talk, a question, or an answer about the item" } },
  price: { type: "choice", instructions: "Does the person ask what it costs, or for a lower price or a discount?", criteria: { yes: "Asks how much it is, says it is expensive, bargains, or asks for a discount", no: "Says nothing about price or money" } },
  decide(p, top) {
    if (p.danger >= 0.3) return "danger";
    if (p.yes >= 0.75) return "yes"; // an order page needs a clear yes
    return ["no", "else", "question", "chat"].includes(top) && p[top] >= 0.5 ? top : null;
  },
};
