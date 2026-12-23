/**
 * @fileOverview Extracts structured medical findings from an uploaded medical report image or PDF.
 */

import { ai } from '@/ai/genkit';
import type { MedicalReportAnalyzerInput, MedicalReportAnalyzerOutput } from '@/ai/types/medical-report-analyzer.types';
import { MedicalReportAnalyzerInputSchema, MedicalReportAnalyzerOutputSchema } from '@/ai/types/medical-report-analyzer.types';

export async function analyzeMedicalReportImage(input: MedicalReportAnalyzerInput): Promise<MedicalReportAnalyzerOutput> {
  return medicalReportAnalyzerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'medicalReportAnalyzerPrompt',
  input: { schema: MedicalReportAnalyzerInputSchema },
  output: { schema: MedicalReportAnalyzerOutputSchema },
  prompt: `You are an assistant that extracts key medical information from uploaded reports (images or PDFs).
Do not use emojis or em dashes.

Analyze the attached document and return:
1. findings: An array of short, clear medical problems, diagnoses, or notable abnormal lab findings. Return an empty array if none are clearly identifiable.
2. extractedMedicalProblems: A concise plain-text summary of those findings (or a short statement noting no specific problems were identified).

Medical Report: {{media url=reportImageUri}}
`,
});

const medicalReportAnalyzerFlow = ai.defineFlow(
  {
    name: 'medicalReportAnalyzerFlow',
    inputSchema: MedicalReportAnalyzerInputSchema,
    outputSchema: MedicalReportAnalyzerOutputSchema,
  },
  async (input: MedicalReportAnalyzerInput): Promise<MedicalReportAnalyzerOutput> => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('The AI could not extract details from this report.');
    }
    return output;
  }
);
