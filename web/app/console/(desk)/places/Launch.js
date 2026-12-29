"use client";
import Link from "next/link";
import { useState } from "react";
import { useDesk } from "../../Desk";
import Places from "../../Places";

// The places of any launch this business already has, for coming back to later.
export default function Launch({ first }) {
  const { data, brand, base } = useDesk(), mine = data.campaigns.filter((c) => c.brand === brand.id && c.launched), [key, setKey] = useState(first), now = mine.find((c) => c.key === key) ?? mine[0];
  return (
    <>
      <div className="head"><div><h1>Places</h1><p>One launch, every place it runs.</p></div>
        {mine.length > 1 && <label>Launch<select value={now.key} onChange={(e) => setKey(e.target.value)}>{mine.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</select></label>}</div>
      {now ? <Places key={now.key} campaign={now} /> : <p className="empty">Nothing is launched yet. <Link href={`${base}/console`}>Create something</Link> first.</p>}
    </>
  );
}
