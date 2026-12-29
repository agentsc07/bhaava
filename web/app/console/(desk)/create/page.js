import Create from "../../Create";
import "../../create.css";

export const metadata = { title: "Your ad" };

export default async function Page({ searchParams }) {
  const { id, goal, open } = await searchParams;
  return <Create key={id ?? goal ?? "last"} id={id} goal={goal} first={open} />;
}
