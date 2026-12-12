import { createApp, postRoute, startServer } from "@week1/shared/server";
import { config } from "./config.js";
import { validateReplyRequest } from "./validate.js";
import { buildPrompt } from "./prompt.js";
import { generateText } from "./gemini.js";

const app = createApp();

// validate -> 400 before any model call; handle -> { response }; errors -> 502
postRoute(app, "/support/reply", {
  validate: validateReplyRequest,
  handle: (value) => generateText(buildPrompt(value)),
  failureMessage: "Unable to generate a reply right now. Please try again later.",
});

startServer(app, config, "Customer support API");
