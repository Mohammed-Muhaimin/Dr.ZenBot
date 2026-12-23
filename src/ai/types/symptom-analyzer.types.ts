import { z } from 'zod';

export const SymptomAnalyzerInputSchema = z.object({
  symptoms: z
    .string()
    .describe(
      'A detailed description of the symptoms experienced by the user, including onset, duration, severity, and any other relevant details.'
    ),
  medicalHistory: z
    .string()
    .optional()
    .describe(
      'Optional additional medical history, pre-existing conditions, medications, or allergies.'
    ),
  severity: z
    .number()
    .min(1)
    .max(10)
    .optional()
    .describe('Self-reported symptom severity on a scale from 1 to 10.'),
  duration: z
    .string()
    .optional()
    .describe('How long the user has experienced these symptoms.'),
});
export type SymptomAnalyzerInput = z.infer<typeof SymptomAnalyzerInputSchema>;

export const UrgencyLevelSchema = z.enum(['self_care', 'schedule_visit', 'urgent']);
export type UrgencyLevel = z.infer<typeof UrgencyLevelSchema>;

export const SymptomAnalyzerOutputSchema = z.object({
  urgencyLevel: UrgencyLevelSchema.describe(
    'Recommended level of care: self_care for mild issues, schedule_visit for non-emergency professional review, urgent for red-flag symptoms requiring prompt medical attention.'
  ),
  urgencySummary: z
    .string()
    .describe('One concise sentence explaining the recommended urgency level.'),
  potentialConditions: z
    .array(z.string())
    .describe('Concise list of potential conditions or contributing factors.'),
  recommendations: z
    .array(z.string())
    .describe('Actionable next steps for the user.'),
});
export type SymptomAnalyzerOutput = z.infer<typeof SymptomAnalyzerOutputSchema>;
