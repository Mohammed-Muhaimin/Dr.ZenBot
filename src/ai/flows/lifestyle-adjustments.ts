/**
 * @fileOverview Provides categorized lifestyle adjustments for a selected condition.
 */

import { ai } from '@/ai/genkit';
import type { LifestyleAdjustmentsInput, LifestyleAdjustmentsOutput } from '@/ai/types/lifestyle-adjustments.types';
import { LifestyleAdjustmentsInputSchema, LifestyleAdjustmentsOutputSchema } from '@/ai/types/lifestyle-adjustments.types';

export async function getLifestyleAdjustments(input: LifestyleAdjustmentsInput): Promise<LifestyleAdjustmentsOutput> {
  return lifestyleAdjustmentsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'lifestyleAdjustmentsPrompt',
  input: { schema: LifestyleAdjustmentsInputSchema },
  output: { schema: LifestyleAdjustmentsOutputSchema },
  prompt: `For the condition "{{{diagnosis}}}", provide practical, evidence-informed lifestyle adjustments grouped into 3 to 4 concise categories (such as Diet and Hydration, Sleep and Rest, Daily Activity, Symptom Relief).
Each category should have 2 to 3 short actionable bullet items.
Also include a concise whenToSeeDoctor note.
Do not use emojis or em dashes.
`,
});

const lifestyleAdjustmentsFlow = ai.defineFlow(
  {
    name: 'lifestyleAdjustmentsFlow',
    inputSchema: LifestyleAdjustmentsInputSchema,
    outputSchema: LifestyleAdjustmentsOutputSchema,
  },
  async (input: LifestyleAdjustmentsInput): Promise<LifestyleAdjustmentsOutput> => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('The AI did not return valid lifestyle adjustments.');
    }
    return output;
  }
);
