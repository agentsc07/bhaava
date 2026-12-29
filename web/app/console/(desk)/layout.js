import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { consoleDoor } from "../../access";
import Desk from "../Desk";
import "../../scene/scene.css";
import "../console.css";

export const metadata = { title: { default: "Bhaava console", template: "%s · Bhaava console" }, description: "Where a brand approves what its ads say." };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#fbf7ef" };

export default async function Layout({ children }) {
  if ((await consoleDoor({ headers: await headers() })) !== "open") redirect("/console/enter");
  return <Desk>{children}</Desk>;
}
