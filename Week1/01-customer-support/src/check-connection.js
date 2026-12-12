// Step 2 connectivity check: a standalone, harmless prompt.
import { generateText } from "./gemini.js";

try {
  const text = await generateText("Reply with exactly: Connection OK");
  console.log("Gemini says:", text);
} catch (err) {
  console.error("Connection failed:", err.message);
  process.exit(1);
}
