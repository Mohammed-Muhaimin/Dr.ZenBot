import { z } from 'zod';

export const DoctorInfoSchema = z.object({
  id: z.string(),
  name: z.string().describe('Name of the doctor or clinic.'),
  specialty: z.string().describe('Medical specialty of the doctor.'),
  address: z.string().describe('Full address of the clinic.'),
  phone: z.string().describe('Contact phone number.'),
  area: z.string().describe('General area or city of practice.'),
  conditionsTreated: z.array(z.string()).describe('List of conditions or keywords they handle.'),
});
export type DoctorInfo = z.infer<typeof DoctorInfoSchema>;

export const RecommendDoctorsInputSchema = z.object({
  diagnoses: z.array(z.string()).min(1, 'At least one diagnosis is required.').describe('Suggested conditions.'),
  area: z.string().optional().describe('Desired area or city (for example, Mysore).'),
});
export type RecommendDoctorsInput = z.infer<typeof RecommendDoctorsInputSchema>;

export const RecommendDoctorsOutputSchema = z.object({
  doctors: z.array(DoctorInfoSchema).describe('Recommended doctors.'),
});
export type RecommendDoctorsOutput = z.infer<typeof RecommendDoctorsOutputSchema>;
