import "./style.css";

export const metadata = { title: "Andaaz", description: "Ads guess who you are. Ours asks how you are." };
export const viewport = { width: "device-width", initialScale: 1 };

export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
