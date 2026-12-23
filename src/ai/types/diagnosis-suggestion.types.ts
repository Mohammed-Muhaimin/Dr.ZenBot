import { z } from 'zod';

export const SuggestDiagnosisInputSchema = z.object({
  symptoms: z
    .string()
    .describe("A detailed description of the user's symptoms."),
  medicalHistory: z.string().optional().describe("The user's medical history."),
  severity: z.number().min(1).max(10).optional().describe('Self-reported severity (1 to 10).'),
  duration: z.string().optional().describe('How long symptoms have lasted.'),
});
export type SuggestDiagnosisInput = z.infer<typeof SuggestDiagnosisInputSchema>;

export const DiagnosisItemSchema = z.object({
  name: z.string().describe('Short name of the possible condition.'),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe('Relative likelihood score from 0 to 1.'),
  explanation: z
    .string()
    .describe('One short sentence explaining why this condition fits the input.'),
});
export type DiagnosisItem = z.infer<typeof DiagnosisItemSchema>;

export const SuggestDiagnosisOutputSchema = z.object({
  diagnoses: z
    .array(DiagnosisItemSchema)
    .describe('Ranked list of possible conditions from most to least likely.'),
  reasoning: z
    .string()
    .describe('Concise clinical reasoning summarizing how the symptoms map to the suggestions.'),
});
export type SuggestDiagnosisOutput = z.infer<typeof SuggestDiagnosisOutputSchema>;
