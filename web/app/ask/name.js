// Whole words only: matching parts of words blanked real names such as Gandhi, Kothari and Achut.
const RUDE = new Set(["fuck", "fucker", "fucking", "shit", "bitch", "cunt", "dick", "asshole", "bastard", "slut", "whore",
  "chut", "chutiya", "chutiye", "gand", "gandu", "lund", "madarchod", "bhenchod", "behenchod", "bhosdike", "randi",
  "lanja", "lanjakodaka", "puku", "modda", "dengey", "punda", "otha", "thevidiya"]);

export function cleanName(name) {
  const kept = name.replace(/[^\p{L}\p{M} ]/gu, "").slice(0, 16);
  return kept.toLowerCase().split(/ +/).some((word) => RUDE.has(word)) ? "" : kept;
}
