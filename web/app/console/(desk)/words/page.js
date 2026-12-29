import { redirect } from "next/navigation";

// These answers now live on one page.
export default function Page() { redirect("/console/create?open=sound"); }
