import { connection } from "next/server";
import { sampleInvite } from "../../../lib/visit.js";
import Join from "../../join/Join";
import "../../join/join.css";

export const metadata = { title: "Draw your own shop | Bhaava", description: "A photo, a few words or your voice becomes a drawn stall. Nothing is saved." };
export const viewport = { themeColor: "#fff3dc", interactiveWidget: "resizes-content" };

export default async function Page() { await connection(); return <Join sample invite={await sampleInvite()} first="en" />; }
