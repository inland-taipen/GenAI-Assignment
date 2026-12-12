import { isPlainObject, isNonBlankString, checkStringFields } from "@week1/shared/validate";

/**
 * Validates the evaluation request.
 * Whitespace-only answers are rejected: there is nothing to evaluate.
 * Returns { errors } or { value } with trimmed fields.
 */
export function validateEvaluateRequest(body) {
  if (!isPlainObject(body)) return { errors: ["Request body must be a JSON object"] };

  const errors = checkStringFields(body, { topic: 100, difficulty: 50, question: 1000, candidateAnswer: 5000 });

  // Bonus: optional reference answer.
  const { referenceAnswer } = body;
  if (referenceAnswer !== undefined && (!isNonBlankString(referenceAnswer) || referenceAnswer.trim().length > 5000)) {
    errors.push("referenceAnswer, if provided, must be a non-empty string of at most 5000 characters");
  }

  if (errors.length) return { errors };

  return {
    value: {
      topic: body.topic.trim(),
      difficulty: body.difficulty.trim(),
      question: body.question.trim(),
      candidateAnswer: body.candidateAnswer.trim(),
      referenceAnswer: isNonBlankString(referenceAnswer) ? referenceAnswer.trim() : undefined,
    },
  };
}
