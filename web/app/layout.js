import { Anek_Telugu, Baloo_Thambi_2, Mukta, Mukta_Malar, Ramabhadra, Yatra_One } from "next/font/google";
import "./style.css";

// Yatra One is drawn from painted Indian signboards and covers Devanagari and Latin.
const display = Yatra_One({ weight: "400", subsets: ["latin", "devanagari"], variable: "--font-display" });
const text = Mukta({ weight: ["400", "600"], subsets: ["latin", "devanagari"], variable: "--font-text" });
// Neither has Telugu letters, so these two stand behind them. They load only when the ad turns to Telugu.
const telugu = Ramabhadra({ weight: "400", subsets: ["telugu"], variable: "--font-telugu-face", preload: false });
const teluguText = Anek_Telugu({ weight: ["400", "600"], subsets: ["telugu"], variable: "--font-telugu-text-face", preload: false });
// Tamil the same way: Baloo Thambi is as round and heavy as a painted board, and Mukta Malar is Mukta's own Tamil. (Coiny leaves a hole after அ, so அம்மா read as two words.)
const tamil = Baloo_Thambi_2({ weight: "800", subsets: ["tamil"], variable: "--font-tamil", preload: false });
const tamilText = Mukta_Malar({ weight: ["400", "600"], subsets: ["tamil"], variable: "--font-tamil-text", preload: false });

export const metadata = { title: "Bhaava. The feeling behind the words.", description: "Ads guess who you are. Ours asks how you are.", robots: { index: false } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#17151c" };

export default function Layout({ children }) {
  return <html lang="en" className={`${display.variable} ${text.variable} ${telugu.variable} ${teluguText.variable} ${tamil.variable} ${tamilText.variable}`}><body>{children}</body></html>;
}
