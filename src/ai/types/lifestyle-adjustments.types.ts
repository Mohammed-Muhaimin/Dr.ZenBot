import { z } from 'zod';

export const LifestyleAdjustmentsInputSchema = z.object({
  diagnosis: z
    .string()
    .describe('The condition to generate practical lifestyle adjustments for.'),
});
export type LifestyleAdjustmentsInput = z.infer<typeof LifestyleAdjustmentsInputSchema>;

export const AdjustmentCategorySchema = z.object({
  category: z.string().describe('Short category name such as Diet, Sleep, Activity, or Recovery.'),
  items: z.array(z.string()).describe('Concise actionable recommendations for this category.'),
});
export type AdjustmentCategory = z.infer<typeof AdjustmentCategorySchema>;

export const LifestyleAdjustmentsOutputSchema = z.object({
  categories: z
    .array(AdjustmentCategorySchema)
    .describe('Grouped lifestyle recommendations.'),
  whenToSeeDoctor: z
    .string()
    .describe('Concise guidance on signs that warrant seeing a healthcare professional.'),
});
export type LifestyleAdjustmentsOutput = z.infer<typeof LifestyleAdjustmentsOutputSchema>;
