import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

export const GEMINI_MODEL = 'googleai/gemini-3.8-flash';

export function resolveApiKey(apiKey?: string): string {
  const key = (
    apiKey?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_GENAI_API_KEY?.trim() ||
    ''
  );
  if (!key) {
    throw new Error('Gemini API key required. Add your free key in API Key settings to continue.');
  }
  return key;
}

export function getAi(apiKey?: string) {
  const key = apiKey?.trim();
  return genkit({
    plugins: [googleAI(key ? { apiKey: key } : undefined)],
    model: GEMINI_MODEL,
  });
}

export const ai = getAi();
