"use client";
import campaign from "../campaign.json";
import Stall from "./Stall";
import { useScene } from "./useScene";
import "./scene.css";

// Temporary: buttons that drive the stall by hand, for judging the picture alone.
const SCENES = ["opening", "gentle", "cheerful", "straight", "comfort", "closed"];

export default function ScenePage() {
  const [scene, change] = useScene("opening");
  const line = campaign.moods[scene]?.openings[0] ?? (scene === "closed" ? campaign.goodbye : campaign.question);
  return (
    <main className="stage">
      <Stall scene={scene} name="Asha" />
      <div className="words"><p className="label">Scene test</p><h1 className="say">{line}</h1></div>
      <nav className="temp" aria-label="Temporary scene buttons">
        {SCENES.map((key) => <button key={key} aria-pressed={scene === key} onClick={() => change(key)}>{key[0].toUpperCase() + key.slice(1)}</button>)}
      </nav>
    </main>
  );
}
