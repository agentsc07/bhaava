import Launch from "./Launch";

export const metadata = { title: "Places" };

export default async function Page({ searchParams }) { return <Launch first={(await searchParams).c} />; }
