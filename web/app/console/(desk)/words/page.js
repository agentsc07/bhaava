import Words from "../../Words";

export const metadata = { title: "Words" };

export default async function Page({ searchParams }) { return <Words first={(await searchParams).product} />; }
