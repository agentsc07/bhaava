import { Mukta, Yatra_One } from "next/font/google";
import "./style.css";

// Yatra One is drawn from painted Indian signboards and covers Devanagari and Latin.
const display = Yatra_One({ weight: "400", subsets: ["latin", "devanagari"], variable: "--font-display" });
const text = Mukta({ weight: ["400", "600"], subsets: ["latin", "devanagari"], variable: "--font-text" });

export const metadata = { title: "Andaaz", description: "Ads guess who you are. Ours asks how you are." };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#17151c" };

export default function Layout({ children }) {
  return <html lang="en" className={`${display.variable} ${text.variable}`}><body>{children}</body></html>;
}
