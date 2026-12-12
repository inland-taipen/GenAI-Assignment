import { createApp, postRoute, startServer } from "@week1/shared/server";
import { validatePrompt } from "@week1/shared/validate";
import { runAgent } from "@week1/shared/agent-utils";
import { config } from "./config.js";
import { helpdeskAgent } from "./agent.js";

const app = createApp();

postRoute(app, "/helpdesk/chat", {
  validate: validatePrompt,
  handle: async (prompt) => (await runAgent(helpdeskAgent, prompt)).text,
  failureMessage: "Unable to answer right now. Please try again later.",
});

startServer(app, config, "University helpdesk");
