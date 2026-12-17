import { env } from '../../../config/env.js';

export async function complete({ system, prompt, maxTokens = 400 }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.ai.model}:generateContent?key=${env.ai.apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      // These are short, low-latency coach responses — disable "thinking" so it doesn't eat
      // into maxOutputTokens and truncate the actual reply (Gemini 2.5 defaults it on).
      generationConfig: { maxOutputTokens: maxTokens, thinkingConfig: { thinkingBudget: 0 } },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${body}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}
