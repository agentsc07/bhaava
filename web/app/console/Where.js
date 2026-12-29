"use client";
import { useDesk } from "./Desk";
import { Chips, Field, Pick, hoursOf } from "./parts";
import { SITES } from "./patterns";

const REACH = [["500", "500 m"], ["1000", "1 km"], ["2000", "2 km"], ["5000", "5 km"], ["", "Whole area"]];
export default function Where({ c, put, faults }) {
  const { data, shops } = useDesk(), allDay = c.hours[0] === "00:00" && c.hours[1] === "24:00", late = c.hours[1] === "24:00";
  return (
    <>
      <Pick label="How far from the shop?" options={REACH.some(([m]) => m === String(c.reach ?? "")) ? REACH : [...REACH, [String(c.reach), `${c.reach} m`]]} value={String(c.reach ?? "")} onChange={(m) => put({ reach: m ? Number(m) : null })} />
      <Chips label="Areas" options={data.areas.map((a) => [a.id, a.name.en])} value={c.areas} least={1} onChange={(areas) => put({ areas })} />
      <Chips label="Shops" options={shops.map((s) => [s.id, `${s.name.en}, ${hoursOf(s).toLowerCase()}`])} value={c.shops} least={1} onChange={(next) => put({ shops: next })} />
      <Pick label="Hours" options={[["some", "Set hours"], ["all", "All day"]]} value={allDay ? "all" : "some"} onChange={(v) => put({ hours: v === "all" ? ["00:00", "24:00"] : ["10:00", "22:00"] })} />
      {!allDay && <div className="pair"><Field label="From" type="time" value={c.hours[0]} onChange={(e) => put({ hours: [e.target.value, c.hours[1]] })} />
        <Field label="Until" type="time" value={late ? "00:00" : c.hours[1]} error={faults.hours} hint={late ? "Midnight" : undefined} onChange={(e) => put({ hours: [c.hours[0], e.target.value === "00:00" ? "24:00" : e.target.value] })} /></div>}
      <div className="pair"><Field label="First day" type="date" value={c.starts} error={faults.starts} onChange={(e) => put({ starts: e.target.value })} /><Field label="Last day" type="date" min={c.starts} value={c.ends} error={faults.ends} onChange={(e) => put({ ends: e.target.value })} /></div>
      <Chips label="Where people meet it" options={Object.entries(SITES)} value={c.sites} least={1} onChange={(sites) => put({ sites })} />
    </>
  );
}
