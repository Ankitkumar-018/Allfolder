const axios = require('axios');
const config = require('../config');
const { buildRubricPrompt } = require('../utils/promptBuilder');
const { extractJsonObject, clampScore } = require('../utils/jsonParser');

async function gradeWithOllama({ question, code, executionResult, rubric }) {
  const prompt = buildRubricPrompt({ question, code, executionResult, rubric });

  const response = await axios.post(
    `${config.ollamaBaseUrl}/api/generate`,
    {
      model: config.ollamaModel,
      prompt,
      stream: false,
      format: 'json',
      options: {
        temperature: 0
      }
    },
    { timeout: 60000 }
  );

  const raw = response?.data?.response;
  const parsed = extractJsonObject(raw);

  const logicScore = clampScore(parsed.logic_score, 0, rubric.logic);
  const readabilityScore = clampScore(parsed.readability_score, 0, rubric.readability);
  const optimizationScore = clampScore(parsed.optimization_score, 0, rubric.optimization);
  const total = logicScore + readabilityScore + optimizationScore;

  return {
    logic_score: logicScore,
    readability_score: readabilityScore,
    optimization_score: optimizationScore,
    total,
    feedback: String(parsed.feedback || '').trim()
  };
}

module.exports = { gradeWithOllama };
