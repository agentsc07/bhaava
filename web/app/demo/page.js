import { Anek_Latin, Baloo_2, Khand, Martel, Vesper_Libre } from "next/font/google";
import Demo from "./Demo";
import "./demo.css";

// Every invented app has its own typeface; the news site has one for headlines and one for reading. The page around them uses the ad's own two faces.
const music = Anek_Latin({ subsets: ["latin"], variable: "--font-music" });
const story = Vesper_Libre({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-story" });
const clips = Baloo_2({ subsets: ["latin"], variable: "--font-clips" });
const head = Khand({ weight: ["600"], subsets: ["latin", "devanagari"], variable: "--font-news" });
const read = Martel({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-read" });

export const metadata = { title: "Bhaava in an ad break", description: "Ads guess who you are. Ours asks how you are." };

export default function Page() {
  return <Demo fonts={`${music.variable} ${story.variable} ${clips.variable} ${head.variable} ${read.variable}`} />;
}
