/**
 * @fileOverview Analyzes user-reported symptoms to determine urgency, potential conditions, and next steps.
 */

import { ai } from '@/ai/genkit';
import type { SymptomAnalyzerInput, SymptomAnalyzerOutput } from '@/ai/types/symptom-analyzer.types';
import { SymptomAnalyzerInputSchema, SymptomAnalyzerOutputSchema } from '@/ai/types/symptom-analyzer.types';

export async function analyzeSymptoms(input: SymptomAnalyzerInput): Promise<SymptomAnalyzerOutput> {
  return symptomAnalyzerFlow(input);
}

const symptomAnalyzerPrompt = ai.definePrompt({
  name: 'symptomAnalyzerPrompt',
  input: { schema: SymptomAnalyzerInputSchema },
  output: { schema: SymptomAnalyzerOutputSchema },
  prompt: `You are a careful, clear medical information assistant.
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

Symptoms: {{{symptoms}}}
Duration: {{{duration}}}
Severity (1-10): {{{severity}}}
Medical History: {{{medicalHistory}}}
`,
});

const symptomAnalyzerFlow = ai.defineFlow(
  {
    name: 'symptomAnalyzerFlow',
    inputSchema: SymptomAnalyzerInputSchema,
    outputSchema: SymptomAnalyzerOutputSchema,
  },
  async (input: SymptomAnalyzerInput): Promise<SymptomAnalyzerOutput> => {
    const { output } = await symptomAnalyzerPrompt(input);
    if (!output) {
      throw new Error('The AI did not return a valid symptom analysis.');
    }
    return output;
  }
);
