/**
 * @fileOverview Recommends doctors based on suggested diagnoses and an optional area.
 */

import { ai } from '@/ai/genkit';
import { getDoctorsByConditionsAndArea as fetchDoctorsService, type DoctorInfo as ServiceDoctorInfo } from '@/services/doctor-service';
import type { RecommendDoctorsInput, RecommendDoctorsOutput, DoctorInfo } from '@/ai/types/recommend-doctors.types';
import { RecommendDoctorsInputSchema, RecommendDoctorsOutputSchema } from '@/ai/types/recommend-doctors.types';

export async function recommendDoctors(input: RecommendDoctorsInput): Promise<RecommendDoctorsOutput> {
  return recommendDoctorsFlow(input);
}

const recommendDoctorsFlow = ai.defineFlow(
  {
    name: 'recommendDoctorsFlow',
    inputSchema: RecommendDoctorsInputSchema,
    outputSchema: RecommendDoctorsOutputSchema,
  },
  async (input: RecommendDoctorsInput): Promise<RecommendDoctorsOutput> => {
    const doctorsFromService: ServiceDoctorInfo[] = await fetchDoctorsService(input.diagnoses, input.area);

    const mappedDoctors: DoctorInfo[] = doctorsFromService.map((doc) => ({
      id: doc.id,
      name: doc.name,
      specialty: doc.specialty,
      address: doc.address,
      phone: doc.phone,
      area: doc.area,
      conditionsTreated: doc.conditionsTreated,
    }));

    return { doctors: mappedDoctors };
  }
);

export type { RecommendDoctorsInput, RecommendDoctorsOutput, DoctorInfo };
