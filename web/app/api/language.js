// The ad speaks English until a reply is clearly in Hindi or Telugu. When unsure, it stays as it is.
const count = (text, range) => (text.match(range) ?? []).length;

// Returns "en", "hi" or "te" when the letters settle it, or null for Hindi or Telugu that may be typed in English letters.
export function fromLetters(text) {
  const hindi = count(text, /[\u0900-\u0963\u0966-\u097f]/g), telugu = count(text, /[\u0c00-\u0c7f]/g), latin = count(text, /[a-z]/gi);
  if (telugu > hindi && telugu * 2 >= latin) return "te";
  if (hindi > telugu && hindi * 2 >= latin) return "hi";
  return latin > 0 ? null : "en";
}

// Marathi, Nepali and others share Hindi's letters, so a spoken reply must also be recognised as Hindi or Telugu.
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
    other: "Another language, a name, or too short to tell",
  },
};
export function fromTyped({ choice, probabilities }) {
  return probabilities[choice] >= 0.7 ? { hindi: "hi", telugu: "te" }[choice] ?? "en" : "en";
}
