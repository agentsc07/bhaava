import { Hind, Hind_Guntur, Hind_Madurai } from "next/font/google";

// The desk is a tool, so it has one plain typeface, the same family in every script. Painted lettering stays on the stalls.
const latin = Hind({ weight: ["400", "500", "600"], subsets: ["latin", "devanagari"], variable: "--font-ui" });
const telugu = Hind_Guntur({ weight: ["400", "500", "600"], subsets: ["telugu"], variable: "--font-ui-te", preload: false });
const tamil = Hind_Madurai({ weight: ["400", "500", "600"], subsets: ["tamil"], variable: "--font-ui-ta", preload: false });
export const UI_FONTS = [latin, telugu, tamil].map((f) => f.variable).join(" ");
