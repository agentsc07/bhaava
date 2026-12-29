import Wall from "./Wall";
import { SITE_FONTS } from "../demo/fonts";
import "../demo/demo.css";
import "../scene/scene.css";
import "./wall.css";

export const metadata = { title: "One ad break, four people | Bhaava", description: "The same ad break on four sites. Four people answer, and each gets something different." };
export const viewport = { themeColor: "#16203a" };

export default function Page() {
  return <Wall fonts={SITE_FONTS} />;
}
