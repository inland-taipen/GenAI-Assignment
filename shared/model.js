import { ChatGoogle } from "@langchain/google";

/**
 * Creates a LangChain Gemini chat model. Call it once at module level
 * (not inside a route) so the client is reused across requests.
 */
export function createChatModel(config, { temperature = 0.3 } = {}) {
  return new ChatGoogle({
    model: config.model,
    apiKey: config.apiKey,
    temperature, // affects variation, not factual accuracy
  });
}
