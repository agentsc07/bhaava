import Demo from "./Demo";
import { SITE_FONTS } from "./fonts";
import "./demo.css";
import "./how.css";

export const metadata = { title: "Bhaava in an ad break", description: "Ads guess who you are. Ours asks how you are." };

export default function Page() {
  return <Demo fonts={SITE_FONTS} />;
}
