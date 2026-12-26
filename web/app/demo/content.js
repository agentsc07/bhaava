// Everything here is invented for the demo: apps, tracks, stories and makers.
export const APPS = {
  music: {
    name: "Dhunpeti", kind: "Music player", what: "music", back: "Your music is back",
    items: [
      { title: "Khidki Wali Seat", by: "The Monsoon Tiffin", length: 214, start: 73 },
      { title: "Aadha Chaand", by: "Chhat Club", length: 187, start: 0 },
      { title: "Last Local Home", by: "Paper Auto", length: 241, start: 0 },
    ],
  },
  story: {
    name: "Lalten", kind: "Audio stories", what: "story", back: "Your story is back",
    title: "The Lamp-Mender of Kothi Lane",
    items: [
      { title: "The lane goes dark", length: 512, start: 0, lines: ["Kothi Lane had eleven lamps, and by Diwali only four of them worked.", "Nobody complained. People simply learned to walk faster.", "Then a woman came with a ladder on her shoulder and asked who was in charge.", "No one was, so she put the ladder down and began."] },
      { title: "A ladder and a jar", length: 604, start: 190, lines: ["She climbed to the fifth lamp with a jar tied to her belt.", "Inside it, something small was glowing, the way a coal does when you breathe on it.", "“Is that fire?” the boy called up.", "“It is what’s left of yesterday,” she said. “Hold the ladder still.”", "He held it with both hands and forgot to be afraid of the dark."] },
      { title: "Eleven windows", length: 547, start: 0, lines: ["By midnight the windows had started to open, one after another.", "Old Mr. Bapat leaned out in his shawl and counted under his breath.", "“Nine,” he said. “There were never nine.”", "The boy looked at the woman. She was already moving the ladder."] },
      { title: "What the boy kept", length: 689, start: 0, lines: ["In the morning the ladder was gone, and so was she.", "On the step she had left the jar, with its lid on tight.", "He carried it home under his shirt, warm against his ribs.", "He has never told anyone what was inside. He is about to tell you."] },
    ],
  },
  clips: {
    name: "Palchhin", kind: "Short videos", what: "video", back: "Your video is back",
    items: [
      { title: "One rangoli, start to finish", by: "Aangan Drawing Club", length: 48, start: 24 },
      { title: "Kite evening on our roof", by: "Patang Post", length: 40, start: 0 },
      { title: "Printing a bedsheet by hand", by: "Neel Block Works", length: 56, start: 0 },
    ],
  },
};

export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
