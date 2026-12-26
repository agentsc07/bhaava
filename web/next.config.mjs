import { existsSync } from "node:fs";

// Locally the key lives in andaaz/.env. When hosted, set SARVAM_API_KEY on the host instead.
if (existsSync("../.env")) process.loadEnvFile("../.env");

export default {};
