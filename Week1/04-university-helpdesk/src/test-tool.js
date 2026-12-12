// Steps 2 and 4: test the plain function and the tool WITHOUT any AI call.
// Run: npm run test:tool  (needs no API key)
import assert from "node:assert/strict";
import { getUniversityInformation } from "./lookup.js";

// --- Plain JavaScript lookup ---
assert.equal(getUniversityInformation("attendance").found, true);
assert.equal(getUniversityInformation("  LIBRARY ").information, "The library is open from 8 AM to 10 PM.");
assert.equal(getUniversityInformation("exams").topic, "examination");
assert.equal(getUniversityInformation("hostel wifi").found, false);
console.log("lookup function: all checks passed");

// --- The LangChain tool (tools.js does not load the model, so no API key is needed) ---
const { getUniversityInformationTool } = await import("./tools.js");

const ok = JSON.parse(await getUniversityInformationTool.invoke({ topic: "fees" }));
assert.equal(ok.information, "The semester fee payment deadline is December 5.");

const missing = JSON.parse(await getUniversityInformationTool.invoke({ topic: "hostel wifi" }));
assert.equal(missing.found, false);

await assert.rejects(() => getUniversityInformationTool.invoke({ topic: 123 }), "invalid type must fail Zod validation");
console.log("tool.invoke: all checks passed (valid, unknown topic, invalid type rejected)");
