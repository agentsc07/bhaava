import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { launchOf, originOf } from "../../../lib/places.js";
import AskedWall from "../../AskedWall";
import Go from "./Go";
import "../go.css";

// The link people send each other. Chat apps read the title and picture here; a person goes straight on to the ad.
export async function generateMetadata({ params }) {
  const launch = await launchOf((await params).key);
  if (!launch) return { title: "Bhaava" };
  const title = "Can I ask you something?", description = `Tell a shopkeeper how your day is. An ad for ${launch.brandName} that listens.`;
  return { metadataBase: new URL(originOf(await headers())), title, description, openGraph: { title, description, type: "website", siteName: "Bhaava" }, twitter: { card: "summary_large_image", title, description } };
}
export default async function Page({ params }) {
  const launch = await launchOf((await params).key);
  if (!launch) notFound();
  return <main className="go"><AskedWall /><h1>Can I ask you something?</h1><Go to={`/ask?${new URLSearchParams({ c: launch.key, site: "link", shape: "full" })}`} /></main>;
}
