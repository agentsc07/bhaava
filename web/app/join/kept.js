// What this phone remembers for one invite: the unfinished answers until the tab closes, and the shops already sent. Never the photo or a recording.
const read = (store, key, none) => { try { return JSON.parse(window[store].getItem(key)) ?? none; } catch { return none; } };
const write = (store, key, value) => { try { value === null ? window[store].removeItem(key) : window[store].setItem(key, JSON.stringify(value)); } catch { /* storage is off or full: the page still works */ } };
export const kept = (invite) => {
  const name = `andaaz-join:${invite}`;
  return { draft: () => read("sessionStorage", name, null), saveDraft: (d) => write("sessionStorage", name, d), shops: () => { const s = read("localStorage", name, []); return Array.isArray(s) ? s : []; }, saveShops: (s) => write("localStorage", name, s) };
};
