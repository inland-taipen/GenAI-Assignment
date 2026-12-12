import { isPlainObject, checkStringFields } from "@week1/shared/validate";
import { ALLOWED_TONES } from "./policy.js";

/**
 * Validates the request body.
 * Returns { errors } if invalid, or { value } with trimmed fields if valid.
 */
export function validateReplyRequest(body) {
  if (!isPlainObject(body)) return { errors: ["Request body must be a JSON object"] };

  const errors = checkStringFields(body, { customerName: 100, complaint: 2000, tone: 50 });

  const tone = typeof body.tone === "string" ? body.tone.trim().toLowerCase() : "";
  if (tone && !ALLOWED_TONES.includes(tone)) {
    errors.push(`tone must be one of: ${ALLOWED_TONES.join(", ")}`);
  }

  if (errors.length) return { errors };

  return {
    value: {
      customerName: body.customerName.trim(),
      complaint: body.complaint.trim(),
      tone,
    },
  };
}
