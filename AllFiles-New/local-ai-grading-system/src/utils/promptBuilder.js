function buildRubricPrompt({ question, code, executionResult, rubric }) {
  return [
    'You are an automated code grader.',
    'Grade strictly according to the rubric max scores provided.',
    'Return only strict JSON with keys:',
    '{"logic_score": number, "readability_score": number, "optimization_score": number, "total": number, "feedback": "detailed feedback"}',
    'No extra text, no markdown, no explanation outside JSON.',
    '',
    'Scoring constraints:',
    `logic_score must be between 0 and ${rubric.logic}`,
    `readability_score must be between 0 and ${rubric.readability}`,
    `optimization_score must be between 0 and ${rubric.optimization}`,
    `total must equal logic_score + readability_score + optimization_score`,
    '',
    `Question: ${question}`,
    '',
    'Student code:',
    code,
    '',
    'Execution result:',
    JSON.stringify(executionResult)
  ].join('\n');
}

module.exports = { buildRubricPrompt };
