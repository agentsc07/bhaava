import Stall from "./poster/Drawing";
import "./scene/scene.css";
import "./shut.css";

// A page that has nothing to open still shows the stall, never a blank wall. (The "closed" scene fades to black, so it is not used here.)
export default function Shut() {
  return <div className="shut" aria-hidden="true"><Stall look="tea" keeper="woman" lang="en" signText="Bhaava" shape="card" doing="waiting" product={null} /></div>;
}
