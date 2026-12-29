import { existsSync } from "node:fs";

// Locally the key lives in andaaz/.env. When hosted, set SARVAM_API_KEY on the host instead.
if (existsSync("../.env")) process.loadEnvFile("../.env");

export default { distDir: process.env.ANDAAZ_DIST || ".next", serverExternalPackages: ["@libsql/client", "libsql"],
  // The share picture reads its drawing and letters from here, so they have to travel with it when hosted.
  outputFileTracingIncludes: { "/s/[key]/opengraph-image": ["./app/s/art/**"] } };
