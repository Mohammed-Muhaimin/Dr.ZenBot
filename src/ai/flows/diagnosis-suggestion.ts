/**
 * @fileOverview Suggests ranked possible diagnoses with confidence scores and concise reasoning.
 */

import { ai } from '@/ai/genkit';
import type { SuggestDiagnosisInput, SuggestDiagnosisOutput } from '@/ai/types/diagnosis-suggestion.types';
import { SuggestDiagnosisInputSchema, SuggestDiagnosisOutputSchema } from '@/ai/types/diagnosis-suggestion.types';

export async function suggestDiagnosis(input: SuggestDiagnosisInput): Promise<SuggestDiagnosisOutput> {
  return suggestDiagnosisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestDiagnosisPrompt',
  input: { schema: SuggestDiagnosisInputSchema },
  output: { schema: SuggestDiagnosisOutputSchema },
  prompt: `You are a careful medical information assistant providing educational possibilities, not a formal diagnosis.
Do not use emojis or em dashes. Keep explanations brief and clear for mobile reading.

Return 3 to 5 possible diagnoses ranked from highest to lowest relative confidence (0 to 1).
For each item provide:
- name: concise condition name
- confidence: number between 0 and 1
- explanation: one short sentence linking the user's symptoms to this possibility

Also include a short reasoning summary paragraph.

Symptoms: {{{symptoms}}}
Duration: {{{duration}}}
Severity (1-10): {{{severity}}}
Medical History: {{{medicalHistory}}}
`,
});

const suggestDiagnosisFlow = ai.defineFlow(
  {
    name: 'suggestDiagnosisFlow',
    inputSchema: SuggestDiagnosisInputSchema,
    outputSchema: SuggestDiagnosisOutputSchema,
  },
  async (input: SuggestDiagnosisInput): Promise<SuggestDiagnosisOutput> => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('The AI did not return valid diagnosis suggestions.');
    }
    return output;
  }
);
