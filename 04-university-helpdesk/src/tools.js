import { tool } from "langchain";
import * as z from "zod";
import { getUniversityInformation } from "./lookup.js";
import { KNOWN_TOPICS } from "./data.js";

// JS variable name (getUniversityInformationTool) is different from the
// LLM-facing tool name (get_university_information).
export const getUniversityInformationTool = tool(
  // Callback: the real work, executed by LangChain on our server.
  async ({ topic }) => {
    const result = getUniversityInformation(topic);
    console.log(`[tool executed] get_university_information topic="${topic}" found=${result.found}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Retrieve the official university policy for ONE topic. " +
      `Available topics: ${KNOWN_TOPICS.join(", ")}. ` +
      "Call once per topic; call multiple times for questions about multiple topics. " +
      "Returns found=false when no official information exists.",
    // Zod validates the tool INPUT shape; it does not prove a policy exists.
    schema: z.object({
      topic: z
        .string()
        .min(1)
        .describe(`The policy topic to look up, ideally one of: ${KNOWN_TOPICS.join(", ")}`),
    }),
  }
);
