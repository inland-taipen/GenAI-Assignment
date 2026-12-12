import { universityInformation, KNOWN_TOPICS } from "./data.js";

// Common variations mapped to the canonical topic names.
// The LLM usually sends a canonical topic, but this makes the lookup forgiving.
const ALIASES = {
  exam: "examination",
  exams: "examination",
  examinations: "examination",
  fee: "fees",
  "fee payment": "fees",
  assignment: "assignments",
  "late submission": "assignments",
  scholarships: "scholarship",
  "merit scholarship": "scholarship",
  "library hours": "library",
};

/** Normalises a topic: lowercase, trimmed, internal whitespace collapsed. */
export function normalizeTopic(topic) {
  return String(topic).trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Plain JavaScript lookup, no AI involved.
 * Returns { found: true, topic, information } or { found: false, ... }.
 */
export function getUniversityInformation(topic) {
  const normalized = normalizeTopic(topic);
  const canonical = ALIASES[normalized] ?? normalized;
  const match = universityInformation.find((item) => item.topic === canonical);

  if (match) return { found: true, topic: match.topic, information: match.information };

  return {
    found: false,
    topic: normalized,
    message: `No official university information is available for "${normalized}".`,
    availableTopics: KNOWN_TOPICS,
  };
}
