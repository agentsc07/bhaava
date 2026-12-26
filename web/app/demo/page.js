import { Anek_Latin, Baloo_2, Vesper_Libre } from "next/font/google";
import Demo from "./Demo";
import "./demo.css";

// One typeface per invented app. The page around them uses the ad's own two faces.
const music = Anek_Latin({ subsets: ["latin"], variable: "--font-music" });
const story = Vesper_Libre({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-story" });
const clips = Baloo_2({ subsets: ["latin"], variable: "--font-clips" });

export const metadata = { title: "Andaaz in an ad break", description: "Ads guess who you are. Ours asks how you are." };

export default function Page() {
  return <Demo fonts={`${music.variable} ${story.variable} ${clips.variable}`} />;
}
