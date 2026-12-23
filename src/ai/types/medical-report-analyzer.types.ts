import { z } from 'zod';

export const MedicalReportAnalyzerInputSchema = z.object({
  reportImageUri: z
    .string()
    .describe(
      "An image or PDF of a medical report as a Base64 data URI ('data:<mimetype>;base64,<encoded_data>')."
    ),
});
export type MedicalReportAnalyzerInput = z.infer<typeof MedicalReportAnalyzerInputSchema>;

export const MedicalReportAnalyzerOutputSchema = z.object({
  extractedMedicalProblems: z
    .string()
    .describe('Concise plain-text summary of key medical findings from the report.'),
  findings: z
    .array(z.string())
    .describe('Short individual medical findings, diagnoses, or abnormal values extracted from the report.'),
});
export type MedicalReportAnalyzerOutput = z.infer<typeof MedicalReportAnalyzerOutputSchema>;
