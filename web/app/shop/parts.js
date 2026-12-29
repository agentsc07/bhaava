const PATHS = {
  back: "M15 5l-7 7 7 7", play: "M7 5l12 7-12 7z", stop: "M7 7h10v10H7z", mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4", tick: "M5 12.5l4.5 4.5L19 7.5",
  sound: "M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11", undo: "M9 7L5 11l4 4M5 11h9a5 5 0 0 1 0 10h-3", pen: "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3", on: "M9 5l7 7-7 7", close: "M6 6l12 12M18 6L6 18",
  sell: "M4 9h16l-1.500 11h-13zM8 9a4 4 0 0 1 8 0", offers: "M4 12V5h7l9 9-7 7zM8.500 8.500h.01", hours: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2", neighbours: "M4 20V9l5-4 5 4v11M14 20v-8h6v8M8 13h2M8 17h2", limit: "M7 5h10M7 9h10M8 5c7 0 7 8 0 8l7 7", languages: "M4 5h16v11h-9l-5 4v-4H4zM8 9h8M8 12h5", voice: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4", bring: "M4 8a3 3 0 1 0 6 0 3 3 0 0 0-6 0M2 20c0-4 2-6 5-6s5 2 5 6M18 8v8M14 12h8",
};
export const Icon = ({ id }) => <svg className="icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={PATHS[id]} /></svg>;

// The stall's own lamp: it burns brighter the louder you speak.
export const Lamp = ({ lit }) => (
  <svg className="lamp" data-lit={lit} viewBox="0 0 200 150" aria-hidden="true">
    <defs><radialGradient id="glow"><stop offset="0" stopColor="#ffc774" stopOpacity=".95" /><stop offset=".45" stopColor="#ffb14e" stopOpacity=".38" /><stop offset="1" stopColor="#ffb14e" stopOpacity="0" /></radialGradient></defs>
    <circle className="glow" cx="100" cy="82" r="66" fill="url(#glow)" />
    <path className="cord" d="M100 0v48" /><circle className="bulb" cx="100" cy="80" r="15" /><path className="shade" d="M88 46h24l22 30H66z" />
  </svg>
);
export const Tick = ({ checked, onChange, children }) => <label className="tick"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span><Icon id="tick" /></span>{children}</label>;
