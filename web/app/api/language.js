// The ad speaks English until a reply is clearly in Hindi, Telugu, Tamil, Kannada or Bengali. When unsure, it stays as it is.
const count = (text, range) => (text.match(range) ?? []).length;

// Returns a language when the letters settle it, or null for a reply that may be typed in English letters.
export function fromLetters(text) {
  const n = { hi: count(text, /[\u0900-\u0963\u0966-\u097f]/g), te: count(text, /[\u0c00-\u0c7f]/g), ta: count(text, /[\u0b80-\u0bff]/g), kn: count(text, /[\u0c80-\u0cff]/g), bn: count(text, /[\u0980-\u09ff]/g) }, latin = count(text, /[a-z]/gi);
  const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
  if (n[top] > 0 && n[top] * 2 >= latin) return top;
  return latin > 0 ? null : "en";
}
// English words inside another language's sentence: the live line may then mix the same way.
export const mixed = (text, lang) => lang !== "en" && (fromLetters(text) === null || (text.match(/[a-z]{3,}/gi) ?? []).length > 0);

// Marathi, Nepali and others share Hindi's letters, and Assamese shares Bengali's, so a spoken reply must also be recognised as the language itself.
export function fromSpeech({ transcript, language_code: code, language_probability: sure }) {
  const letters = fromLetters(transcript) ?? "en";
  if (letters === "en") return "en";
  return code === `${letters}-IN` && (sure ?? 1) >= 0.6 ? letters : "en";
}

export const TYPED = {
  type: "choice",
  instructions: "The reply is typed in English letters. Which language are its words in?",
  criteria: {
    english: "English, including Indian English with a stray word such as yaar, na, bhai or accha",
    hindi: "Hindi written in English letters, such as: bahut thak gaya hoon, aaj din accha tha, haan batao",
    telugu: "Telugu written in English letters, such as: chala alasipoyanu, ee roju bagundi, avunu cheppu",
    tamil: "Tamil written in English letters, such as: romba tired ah irukku, innaiku nalla naal, seri sollunga",
    kannada: "Kannada written in English letters, such as: tumba sustagide, ivattu chennagittu, haudu heli",
    bengali: "Bengali written in English letters, such as: khub klanto lagche, ajker dinta bhalo chhilo, haan bolun",
    other: "Another language, a name, or too short to tell",
  },
};
export function fromTyped({ choice, probabilities }) {
  return probabilities[choice] >= 0.7 ? { hindi: "hi", telugu: "te", tamil: "ta", kannada: "kn", bengali: "bn" }[choice] ?? "en" : "en";
}
