import { GoogleGenAI } from "@google/genai";
import { config } from "./config.js";

// One reusable client, created once when the module loads,
// not on every request.
const ai = new GoogleGenAI({ apiKey: config.apiKey });

/**
 * Sends a prompt to Gemini and returns only the generated text.
 * Throws if the call fails or the model returns nothing.
 */
export async function generateText(prompt) {
  const result = await ai.models.generateContent({
    model: config.model,
    contents: prompt,
    config: {
      temperature: 0.4, // affects variation in wording, not factual accuracy
    },
  });

  const text = result.text?.trim();
  if (!text) {
    throw new Error("Model returned an empty response");
  }
  return text;
}
