import { createChatModel } from "@week1/shared/model";
import { config } from "./config.js";

// One reusable chat model for this project, created once.
export const llm = createChatModel(config, { temperature: 0.2 /* lower variation; does NOT guarantee identical grading */ });
