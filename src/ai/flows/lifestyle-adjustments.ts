/**
 * @fileOverview Provides categorized lifestyle adjustments for a selected condition.
 */

import { GEMINI_MODEL, getAi, resolveApiKey } from '@/ai/genkit';
import type { LifestyleAdjustmentsInput, LifestyleAdjustmentsOutput } from '@/ai/types/lifestyle-adjustments.types';
import { LifestyleAdjustmentsOutputSchema } from '@/ai/types/lifestyle-adjustments.types';

export async function getLifestyleAdjustments(
  input: LifestyleAdjustmentsInput,
  apiKey?: string
): Promise<LifestyleAdjustmentsOutput> {
  const resolvedKey = resolveApiKey(apiKey);
  const client = getAi(resolvedKey);

  const prompt = `For the condition "${input.diagnosis}", provide practical, evidence-informed lifestyle adjustments grouped into 3 to 4 concise categories (such as Diet and Hydration, Sleep and Rest, Daily Activity, Symptom Relief).
Each category should have 2 to 3 short actionable bullet items.
Also include a concise whenToSeeDoctor note.
Do not use emojis or em dashes.`;

  const { output } = await client.generate({
    model: GEMINI_MODEL,
    prompt,
    output: { schema: LifestyleAdjustmentsOutputSchema },
    config: { apiKey: resolvedKey },
  });

  if (!output) {
    throw new Error('The AI did not return valid lifestyle adjustments.');
  }
  return output;
}
