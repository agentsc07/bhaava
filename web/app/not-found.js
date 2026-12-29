import AskedWall from "./AskedWall";
import Shut from "./Shut";

export default function NotFound() {
  return <main className="lost"><AskedWall /><Shut /><h1>This page could not be found.</h1><a href="/">Home</a></main>;
}
