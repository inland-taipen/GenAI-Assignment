import { loadConfig } from "@week1/shared/config";

// Reads Week1/.env (shared by all projects). This project also needs Tavily.
export const config = loadConfig({ requireTavily: true });
