import { Anek_Bangla, Anek_Devanagari, Anek_Kannada, Anek_Latin, Anek_Tamil, Anek_Telugu, Baloo_Da_2, Baloo_Tamma_2, Baloo_Thambi_2, Ramabhadra, Yatra_One } from "next/font/google";
import "./style.css";

// Painted letters: only on signs, the name, and one headline a page. Yatra One is drawn from Indian signboards and covers Devanagari and Latin.
const display = Yatra_One({ weight: "400", subsets: ["latin", "devanagari"], variable: "--font-display" });
// It has no Telugu, Tamil, Kannada or Bengali letters, so these four stand behind it. They load only when those letters are on the page. (Coiny leaves a hole after அ, so அம்மா read as two words.)
const telugu = Ramabhadra({ weight: "400", subsets: ["telugu"], variable: "--font-telugu-face", preload: false });
const tamil = Baloo_Thambi_2({ weight: "800", subsets: ["tamil"], variable: "--font-tamil", preload: false });
const kannada = Baloo_Tamma_2({ weight: "800", subsets: ["kannada"], variable: "--font-sign-kn", preload: false });
const bengali = Baloo_Da_2({ weight: "800", subsets: ["bengali"], variable: "--font-sign-bn", preload: false });
// Everything else is Anek, one family drawn for all six scripts, in two weights. style.css joins the six into --font-text.
const latinText = Anek_Latin({ weight: ["400", "600"], subsets: ["latin"], variable: "--anek-latin" });
const hindiText = Anek_Devanagari({ weight: ["400", "600"], subsets: ["devanagari"], variable: "--anek-hindi", preload: false });
const teluguText = Anek_Telugu({ weight: ["400", "600"], subsets: ["telugu"], variable: "--anek-telugu", preload: false });
const tamilText = Anek_Tamil({ weight: ["400", "600"], subsets: ["tamil"], variable: "--anek-tamil", preload: false });
const kannadaText = Anek_Kannada({ weight: ["400", "600"], subsets: ["kannada"], variable: "--font-kn", preload: false });
const bengaliText = Anek_Bangla({ weight: ["400", "600"], subsets: ["bengali"], variable: "--font-bn", preload: false });
const FACES = [display, telugu, tamil, kannada, bengali, latinText, hindiText, teluguText, tamilText, kannadaText, bengaliText].map((f) => f.variable).join(" ");

export const metadata = { title: "Bhaava. The feeling behind the words.", description: "Ads guess who you are. Ours asks how you are.", robots: { index: false } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fff3dc" };

export default function Layout({ children }) {
  return <html lang="en" className={FACES}><body>{children}</body></html>;
}
