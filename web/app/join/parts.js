import Stall from "../scene/Stall";

const PATHS = {
  back: "M15 5l-7 7 7 7", stop: "M7 7h10v10H7z", mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4", tick: "M5 12.5l4.5 4.5L19 7.5",
  camera: "M4 8h3.5L9 5.5h6L16.500 8H20v11H4zM12 16.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600z", pen: "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3", pictures: "M4 6h16v12H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 9.500h.01", pin: "M12 21c4-5 6-8 6-11a6 6 0 0 0-12 0c0 3 2 6 6 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
};
export const Icon = ({ id }) => <svg className="icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={PATHS[id]} /></svg>;
export const Tick = ({ checked, onChange, children }) => <label className="tick"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span><Icon id="tick" /></span>{children}</label>;

// The street, seen through a window of any shape. `shot` is where the camera stands; join.css holds the shots.
export const Street = ({ shot, ...stall }) => <div className="street" data-shot={shot}><div className="view"><div className="shot"><Stall product={null} {...stall} /></div></div></div>;

// The stall's own lamp: it burns brighter the louder you speak.
export const Lamp = ({ lit }) => (
  <svg className="speaklamp" data-lit={lit} viewBox="0 0 200 150" aria-hidden="true">
    <defs><radialGradient id="speakglow"><stop offset="0" stopColor="#ffc774" stopOpacity=".95" /><stop offset=".45" stopColor="#ffb14e" stopOpacity=".38" /><stop offset="1" stopColor="#ffb14e" stopOpacity="0" /></radialGradient></defs>
    <circle className="halo" cx="100" cy="82" r="66" fill="url(#speakglow)" /><path className="flex" d="M100 0v48" /><circle className="globe" cx="100" cy="80" r="15" /><path className="hood" d="M88 46h24l22 30H66z" />
  </svg>
);
