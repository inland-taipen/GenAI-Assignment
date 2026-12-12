import { loadConfig } from "@week1/shared/config";

// Reads Week1/.env (shared by all projects). Exits if a key is missing.
export const config = loadConfig();
