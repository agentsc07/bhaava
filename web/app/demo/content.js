// Everything here is invented for the demo: apps, tracks, stories and makers.
export const APPS = {
  music: {
    name: "Dhunpeti", kind: "Music player", short: "Music", what: "music", back: "Your music is back",
    items: [
      { title: "Khidki Wali Seat", by: "The Monsoon Tiffin", length: 214, start: 73 },
      { title: "Aadha Chaand", by: "Chhat Club", length: 187, start: 0 },
      { title: "Last Local Home", by: "Paper Auto", length: 241, start: 0 },
    ],
  },
  story: {
    name: "Lalten", kind: "Audio stories", short: "Stories", what: "story", back: "Your story is back",
    title: "The Lamp-Mender of Kothi Lane",
    items: [
      { title: "The lane goes dark", length: 512, start: 0, lines: ["Kothi Lane had eleven lamps, and by Diwali only four of them worked.", "Nobody complained. People simply learned to walk faster.", "Then a woman came with a ladder on her shoulder and asked who was in charge.", "No one was, so she put the ladder down and began."] },
      { title: "A ladder and a jar", length: 604, start: 190, lines: ["She climbed to the fifth lamp with a jar tied to her belt.", "Inside it, something small was glowing, the way a coal does when you breathe on it.", "“Is that fire?” the boy called up.", "“It is what’s left of yesterday,” she said. “Hold the ladder still.”", "He held it with both hands and forgot to be afraid of the dark."] },
      { title: "Eleven windows", length: 547, start: 0, lines: ["By midnight the windows had started to open, one after another.", "Old Mr. Bapat leaned out in his shawl and counted under his breath.", "“Nine,” he said. “There were never nine.”", "The boy looked at the woman. She was already moving the ladder."] },
      { title: "What the boy kept", length: 689, start: 0, lines: ["In the morning the ladder was gone, and so was she.", "On the step she had left the jar, with its lid on tight.", "He carried it home under his shirt, warm against his ribs.", "He has never told anyone what was inside. He is about to tell you."] },
    ],
  },
  video: {
    name: "Palchhin", kind: "Short videos", short: "Video", what: "video", back: "Your video is back",
    items: [
      { title: "One rangoli, start to finish", by: "Aangan Drawing Club", length: 48, start: 24 },
      { title: "Kite evening on our roof", by: "Patang Post", length: 40, start: 0 },
      { title: "Printing a bedsheet by hand", by: "Neel Block Works", length: 56, start: 0 },
    ],
  },
  // Nothing plays here, so there is no countdown: the ad waits in the article until the reader opens it.
  news: {
    name: "Khabar Chabutra", kind: "News and cricket", short: "News", what: "article", back: "Your article is back",
    match: {
      title: "Keshri hits a six with one ball left and the Kites take the cup",
      by: "From the ground desk in Kothimir",
      lead: ["The scoreboard at Jhumri Ground had already gone dark when Bhanu Keshri asked how many were needed. Five, from two balls. He looked at the long side of the field, then hit it over the short one.",
        "The Kothimir Kites beat the Nadisar Nightjars by three wickets to win the Talab Trophy, in front of a crowd that had been told to expect rain and brought umbrellas to wave instead."],
      rest: ["Eleven were needed when the last over began. Keshri took a single, and next ball Farhan Mistri was bowled trying to finish it in one swing.",
        "Jobin Thekkan, the last man anyone wanted to see with a bat, drove his first ball through the covers for four. He ran one more, handed over the strike, and by his own account shut his eyes."],
      quote: "I heard it before I saw it. Then the umbrellas went up.", said: "Jobin Thekkan, who took three wickets and faced two balls",
      last: "Earlier, Omkar Tilwe’s 71 had carried the Nightjars to 172 after they lost two wickets in the first three overs. His side will be back next year, he said, and so will the floodlights, once somebody finds the man with the key.",
      card: [
        { team: "Nadisar Nightjars", score: "172/6", overs: "20 overs", rows: [["Omkar Tilwe", "71 off 48"], ["Jobin Thekkan, bowling", "3 for 24"]] },
        { team: "Kothimir Kites", score: "173/7", overs: "19.5 overs", rows: [["Bhanu Keshri", "64 not out off 41"], ["Lalit Borkhade, bowling", "2 for 31"]] },
      ],
    },
    more: [
      { title: "Stepwell opens again after 400 buckets of silt", text: "Neighbours in Gulmohar Gali cleared it by hand over nine Sundays. They found two brass pots, one shoe and, on the last day, water." },
      { title: "Library bus adds a stop for night-shift workers", text: "It now waits by the flour mill until one in the morning. The most borrowed book so far is a guide to sleeping better." },
      { title: "Missing goat had been going to school", text: "Teachers in Jhumri say she sat through three days of geography before anyone asked whose she was. She has been sent home with a report." },
    ],
  },
};

export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
