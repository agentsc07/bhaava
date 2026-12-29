"use client";
import { Field } from "./parts";

const rupees = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export default function Money({ c, put, faults }) {
  const n = (key) => (faults[key] ? 0 : Number(c[key]) || 0), a = n("per_yes"), day = n("daily") || n("budget"), days = Math.max(1, Math.round((Date.parse(c.ends) - Date.parse(c.starts)) / 86_400_000) + 1);
  const box = (key, label, more) => <Field label={label} prefix="₹" inputMode="numeric" className="money" value={c[key] ?? ""} error={faults[key]} onChange={(e) => put({ [key]: key === "daily" && e.target.value === "" ? null : e.target.value.trim() })} {...more} />;
  return (
    <>
      <div className="trio">{box("budget", "In all")}{box("daily", "Most in a day", { placeholder: "No limit" })}{box("per_yes", "For one yes")}</div>
      {a > 0 && day > 0 && <p className="sum">You pay only when someone says yes. That is up to <b>{Math.floor(day / a).toLocaleString("en-IN")} yeses</b> {n("daily") ? "a day" : "in all"}{n("daily") > 0 && n("budget") > 0 && n("budget") < n("daily") * days ? <>, and {rupees(n("budget"))} lasts <b>{Math.ceil(n("budget") / n("daily"))} busy days</b></> : null}.</p>}
      {c.spent > 0 && <p className="hint">{rupees(c.spent)} spent so far, {rupees(c.today)} of it today.</p>}
    </>
  );
}
