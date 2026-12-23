/**
 * @fileOverview Extracts structured medical findings from an uploaded medical report image or PDF.
 */

import { GEMINI_MODEL, getAi, resolveApiKey } from '@/ai/genkit';
import type { MedicalReportAnalyzerInput, MedicalReportAnalyzerOutput } from '@/ai/types/medical-report-analyzer.types';
import { MedicalReportAnalyzerOutputSchema } from '@/ai/types/medical-report-analyzer.types';

export async function analyzeMedicalReportImage(
  input: MedicalReportAnalyzerInput,
  apiKey?: string
): Promise<MedicalReportAnalyzerOutput> {
  const resolvedKey = resolveApiKey(apiKey);
  const client = getAi(resolvedKey);

  const { output } = await client.generate({
    model: GEMINI_MODEL,
    prompt: [
      {
        text: `You are an assistant that extracts key medical information from uploaded reports (images or PDFs).
Do not use emojis or em dashes.

Analyze the attached document and return:
1. findings: An array of short, clear medical problems, diagnoses, or notable abnormal lab findings. Return an empty array if none are clearly identifiable.
2. extractedMedicalProblems: A concise plain-text summary of those findings (or a short statement noting no specific problems were identified).`,
      },
      {
        media: { url: input.reportImageUri },
      },
    ],
    output: { schema: MedicalReportAnalyzerOutputSchema },
    config: { apiKey: resolvedKey },
  });

  if (!output) {
    throw new Error('The AI could not extract details from this report.');
  }
  return output;
}
