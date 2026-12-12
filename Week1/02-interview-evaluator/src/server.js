import { createApp, postRoute, startServer } from "@week1/shared/server";
import { config } from "./config.js";
import { llm } from "./model.js";
import { validateEvaluateRequest } from "./validate.js";
import { buildMessages } from "./prompt.js";

const app = createApp();

postRoute(app, "/interview/evaluate", {
  validate: validateEvaluateRequest,
  handle: async (value) => {
    // llm.invoke returns an AIMessage (content + metadata), not a string.
    const aiMessage = await llm.invoke(buildMessages(value));
    const text = aiMessage.text?.trim();
    if (!text) throw new Error("Model returned an empty response");
    return text;
  },
  failureMessage: "Unable to evaluate the answer right now. Please try again later.",
});

startServer(app, config, "Interview evaluator");
