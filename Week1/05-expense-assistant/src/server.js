import { createApp, postRoute, startServer } from "@week1/shared/server";
import { validatePrompt } from "@week1/shared/validate";
import { runAgent } from "@week1/shared/agent-utils";
import { config } from "./config.js";
import { expenseAgent } from "./agent.js";

const app = createApp();

postRoute(app, "/expenses/chat", {
  validate: validatePrompt,
  handle: async (prompt, req) => {
    // Bonus: explicit user authorization, checked in code (strictly === true).
    const allowExpenseChanges = req.body.authorizeExpenseChanges === true;
    const { text } = await runAgent(expenseAgent, prompt, { configurable: { allowExpenseChanges } });
    return text;
  },
  failureMessage: "Unable to answer right now. Please try again later.",
});

startServer(app, config, "Expense assistant");
