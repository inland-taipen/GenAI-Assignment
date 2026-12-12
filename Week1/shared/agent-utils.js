/**
 * Helpers for createAgent() results.
 * agent.invoke() returns { messages: [...] }: the user message, AI tool-call
 * requests, tool results, ... and finally the AI's answer.
 */

/** Logs every tool call the model actually requested (name + arguments). */
export function logToolCalls(messages) {
  for (const msg of messages) {
    for (const call of msg.tool_calls ?? []) {
      console.log(`[tool call] ${call.name}`, JSON.stringify(call.args));
    }
  }
}

/** True if the trace contains a call to the named tool. */
export function usedTool(messages, toolName) {
  return messages.some((m) => m.tool_calls?.some((c) => c.name === toolName));
}

/** Returns only the final AI answer text, never the intermediate messages. */
export function getFinalText(result) {
  const text = result?.messages?.at(-1)?.text?.trim();
  if (!text) throw new Error("Agent returned no final text");
  return text;
}

/**
 * Runs the agent on one user prompt, logs tool calls and returns
 * { text, messages }. Pass runConfig for e.g. { configurable: {...} }.
 */
export async function runAgent(agent, prompt, runConfig) {
  const result = await agent.invoke({ messages: [{ role: "user", content: prompt }] }, runConfig);
  logToolCalls(result.messages);
  return { text: getFinalText(result), messages: result.messages };
}
