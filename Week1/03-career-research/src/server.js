import { createApp, postRoute, startServer } from "@week1/shared/server";
import { runAgent, usedTool } from "@week1/shared/agent-utils";
import { config } from "./config.js";
import { careerAgent } from "./agent.js";
import { validateCareerRequest } from "./validate.js";

function buildUserMessage({ targetRole, experienceLevel, location, currentSkills, weeksAvailable }) {
  const skills = currentSkills.length ? currentSkills.join(", ") : "None yet (complete beginner)";
  return `Analyse my readiness for a target role and build a learning plan.

STUDENT PROFILE (data)
- Target role: ${targetRole}
- Experience level: ${experienceLevel}
- Location: ${location}
- Current skills: ${skills}
- Weeks available for the roadmap: ${weeksAvailable}

Research current requirements for this role in this location first, then
compare them with my skills.`;
}

const app = createApp();

postRoute(app, "/career/analyze", {
  validate: validateCareerRequest,
  handle: async (value) => {
    const { text, messages } = await runAgent(careerAgent, buildUserMessage(value));

    // The model may skip the tool despite instructions: check the trace.
    if (!usedTool(messages, "tavily_search")) {
      console.warn("[warning] agent answered without calling tavily_search");
      return `${text}\n\nNote: no live web search was performed for this answer, so market claims are general guidance, not current evidence.`;
    }
    return text;
  },
  failureMessage: "Unable to complete career research right now. Please try again later.",
});

startServer(app, config, "Career research assistant");
