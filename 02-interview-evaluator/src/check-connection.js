// Step 2: simple invoke to see what an AIMessage looks like.
import { llm } from "./model.js";

try {
  const msg = await llm.invoke("Reply with exactly: Connection OK");
  console.log("Message type:", msg.constructor.name);
  console.log("Text:", msg.text);
  console.log("Usage metadata:", msg.usage_metadata);
} catch (err) {
  console.error("Connection failed:", err.message);
  process.exit(1);
}
