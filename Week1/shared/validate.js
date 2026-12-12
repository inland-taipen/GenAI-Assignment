/** Reusable validation helpers. Validate BEFORE any paid model call. */

export const isNonBlankString = (v) => typeof v === "string" && v.trim() !== "";

export const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/**
 * Checks required non-blank string fields with max lengths.
 * @param {object} body
 * @param {Record<string, number>} fields  e.g. { topic: 100, question: 1000 }
 * @returns {string[]} error messages (empty if valid)
 */
export function checkStringFields(body, fields) {
  const errors = [];
  for (const [field, maxLength] of Object.entries(fields)) {
    const v = body[field];
    if (!isNonBlankString(v)) errors.push(`${field} is required and must be a non-empty string`);
    else if (v.trim().length > maxLength) errors.push(`${field} must be at most ${maxLength} characters`);
  }
  return errors;
}

/** Validates { prompt } for the chat endpoints. Returns { errors } or { value }. */
export function validatePrompt(body, maxLength = 1000) {
  if (!isPlainObject(body)) return { errors: ["Request body must be a JSON object"] };
  const errors = checkStringFields(body, { prompt: maxLength });
  return errors.length ? { errors } : { value: body.prompt.trim() };
}
