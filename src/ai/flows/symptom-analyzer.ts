/**
 * @fileOverview Analyzes user-reported symptoms to determine urgency, potential conditions, and next steps.
 */

import { GEMINI_MODEL, getAi, resolveApiKey } from '@/ai/genkit';
import type { SymptomAnalyzerInput, SymptomAnalyzerOutput } from '@/ai/types/symptom-analyzer.types';
import { SymptomAnalyzerOutputSchema } from '@/ai/types/symptom-analyzer.types';

export async function analyzeSymptoms(
  input: SymptomAnalyzerInput,
  apiKey?: string
): Promise<SymptomAnalyzerOutput> {
  const resolvedKey = resolveApiKey(apiKey);
  const client = getAi(resolvedKey);

  const prompt = `You are a careful, clear medical information assistant.
Review the user's reported symptoms and context below.
Do not use emojis or em dashes. Keep every sentence direct and easy to read on a mobile screen.

Determine:
1. urgencyLevel:
   - "urgent" for red-flag symptoms (for example chest pain, shortness of breath, sudden severe headache, fainting, severe bleeding, confusion, stroke signs).
   - "schedule_visit" for persistent, worsening, or moderate issues that warrant a doctor visit.
   - "self_care" for mild, common symptoms likely manageable at home while monitoring.
2. urgencySummary: One concise sentence explaining the urgency level.
3. potentialConditions: 3 to 5 clear, concise potential causes or conditions.
4. recommendations: 3 to 5 practical next steps.

Symptoms: ${input.symptoms}
Duration: ${input.duration || 'Not specified'}
Severity (1-10): ${input.severity ?? 'Not specified'}
Medical History: ${input.medicalHistory || 'None provided'}`;

  const { output } = await client.generate({
    model: GEMINI_MODEL,
    prompt,
    output: { schema: SymptomAnalyzerOutputSchema },
    config: { apiKey: resolvedKey },
  });

  if (!output) {
    throw new Error('The AI did not return a valid symptom analysis.');
  }
  return output;
}
