import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// One .env for all Week 1 projects: Week1/.env
const WEEK1_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(WEEK1_DIR, ".env"), quiet: true });

/**
 * Loads and checks configuration. Exits if a required variable is missing.
 * Secrets are never printed.
 * @param {{ requireTavily?: boolean }} options
 */
export function loadConfig({ requireTavily = false } = {}) {
  const required = ["GEMINI_API_KEY", "GEMINI_MODEL", ...(requireTavily ? ["TAVILY_API_KEY"] : [])];
  const missing = required.filter((name) => !process.env[name]);
  if (missing.length) {
    console.error(`Missing ${missing.join(", ")} in ${path.join(WEEK1_DIR, ".env")}`);
    process.exit(1);
  }

  return {
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL,
    tavilyApiKey: process.env.TAVILY_API_KEY,
    port: Number(process.env.PORT) || 3000,
  };
}
