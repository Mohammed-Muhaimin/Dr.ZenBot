/**
 * @fileOverview Suggests ranked possible diagnoses with confidence scores and concise reasoning.
 */

import { GEMINI_MODEL, getAi, resolveApiKey } from '@/ai/genkit';
import type { SuggestDiagnosisInput, SuggestDiagnosisOutput } from '@/ai/types/diagnosis-suggestion.types';
import { SuggestDiagnosisOutputSchema } from '@/ai/types/diagnosis-suggestion.types';

export async function suggestDiagnosis(
  input: SuggestDiagnosisInput,
  apiKey?: string
): Promise<SuggestDiagnosisOutput> {
  const resolvedKey = resolveApiKey(apiKey);
  const client = getAi(resolvedKey);

  const prompt = `You are a careful medical information assistant providing educational possibilities, not a formal diagnosis.
Do not use emojis or em dashes. Keep explanations brief and clear for mobile reading.

Return 3 to 5 possible diagnoses ranked from highest to lowest relative confidence (0 to 1).
For each item provide:
- name: concise condition name
- confidence: number between 0 and 1
- explanation: one short sentence linking the user's symptoms to this possibility

Also include a short reasoning summary paragraph.

Symptoms: ${input.symptoms}
Duration: ${input.duration || 'Not specified'}
Severity (1-10): ${input.severity ?? 'Not specified'}
Medical History: ${input.medicalHistory || 'None provided'}`;

  const { output } = await client.generate({
    model: GEMINI_MODEL,
    prompt,
    output: { schema: SuggestDiagnosisOutputSchema },
    config: { apiKey: resolvedKey },
  });

  if (!output) {
    throw new Error('The AI did not return valid diagnosis suggestions.');
  }
  return output;
}
