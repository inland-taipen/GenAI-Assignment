import { isPlainObject, isNonBlankString, checkStringFields } from "@week1/shared/validate";

/**
 * Validates the student profile.
 * currentSkills must be an array of non-empty strings; an empty array is
 * allowed and represents a beginner.
 */
export function validateCareerRequest(body) {
  if (!isPlainObject(body)) return { errors: ["Request body must be a JSON object"] };

  const errors = checkStringFields(body, { targetRole: 100, experienceLevel: 100, location: 100 });

  const { currentSkills, weeksAvailable } = body;
  if (!Array.isArray(currentSkills)) {
    errors.push("currentSkills is required and must be an array of strings (it may be empty)");
  } else if (currentSkills.length > 50) {
    errors.push("currentSkills may contain at most 50 items");
  } else if (!currentSkills.every((s) => isNonBlankString(s) && s.trim().length <= 50)) {
    errors.push("every item in currentSkills must be a non-empty string (max 50 characters)");
  }

  // Bonus: optional weeksAvailable, a whole number between 1 and 52.
  if (weeksAvailable !== undefined && (!Number.isInteger(weeksAvailable) || weeksAvailable < 1 || weeksAvailable > 52)) {
    errors.push("weeksAvailable, if provided, must be an integer from 1 to 52");
  }

  if (errors.length) return { errors };

  return {
    value: {
      targetRole: body.targetRole.trim(),
      experienceLevel: body.experienceLevel.trim(),
      location: body.location.trim(),
      currentSkills: [...new Set(currentSkills.map((s) => s.trim()))],
      weeksAvailable: weeksAvailable ?? 4,
    },
  };
}
