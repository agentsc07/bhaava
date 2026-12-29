import Desk from "../../console/Desk";
import "../../scene/scene.css";
import "../../console/console.css";

export const metadata = { title: { default: "Sample console | Bhaava", template: "%s · Bhaava sample console" }, description: "Look around the brand console. Nothing is saved." };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#fbf7ef" };

// The real console, with the invented businesses and no password. What it may read is listed in lib/visit.js.
export default function Layout({ children }) { return <Desk sample>{children}</Desk>; }
