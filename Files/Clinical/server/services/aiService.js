import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { SYSTEM_GUARDRAILS, violatesGuardrails } from '../prompts/systemGuardrails.js';

let client = null;
const getClient = () => {
  if (!env.geminiApiKey) {
    throw new ApiError(
      503,
      'AI features are not configured. Set GEMINI_API_KEY in server/.env to enable them.'
    );
  }
  if (!client) client = new GoogleGenerativeAI(env.geminiApiKey);
  return client;
};

/**
 * Sends a prompt to Gemini with the shared guardrail system instruction,
 * strips markdown fences if present, parses the JSON body, and runs the
 * forbidden-pattern safety net before returning.
 *
 * @param {string} userPrompt - task-specific prompt (see server/prompts/*)
 * @returns {Promise<object>} parsed JSON response from the model
 */
export const generateStructuredContent = async (userPrompt) => {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({
    model: env.geminiModel,
    systemInstruction: SYSTEM_GUARDRAILS,
    generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
  });

  let result;
  try {
    result = await model.generateContent(userPrompt);
  } catch (err) {
    throw new ApiError(502, `AI provider request failed: ${err.message}`);
  }

  const rawText = result.response.text();
  const cleaned = rawText.replace(/^```(json)?/i, '').replace(/```$/, '').trim();

  if (violatesGuardrails(cleaned)) {
    throw new ApiError(
      422,
      'AI response was blocked by safety guardrails (possible diagnostic/treatment content). Please try again or handle manually.'
    );
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new ApiError(502, 'AI provider returned a response that could not be parsed');
  }
};
