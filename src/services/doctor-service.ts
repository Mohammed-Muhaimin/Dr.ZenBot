'use server';

/**
 * @fileOverview Service for fetching doctor information from a curated Mysore directory.
 */

export interface DoctorInfo {
  id: string;
  name: string;
  specialty: string;
  address: string;
  phone: string;
  area: string;
  conditionsTreated: string[];
}

const mockDoctors: DoctorInfo[] = [
  {
    id: 'doc1',
    name: 'Dr. Priya Sharma',
    specialty: 'Cardiology',
    address: '123 Jayalakshmipuram Main Road, Mysore, Karnataka, India',
    phone: '+91 98765 43210',
    area: 'Mysore',
    conditionsTreated: ['Hypertension', 'Arrhythmia', 'Coronary Artery Disease', 'Heart Failure', 'Chest Pain'],
  },
  {
    id: 'doc2',
    name: 'Dr. Arjun Rao',
    specialty: 'Dermatology',
    address: '456 Kuvempunagar Complex, Mysore, Karnataka, India',
    phone: '+91 98765 43211',
    area: 'Mysore',
    conditionsTreated: ['Eczema', 'Psoriasis', 'Acne', 'Skin Allergies', 'Hair Loss', 'Fungal Infections'],
  },
  {
    id: 'doc3',
    name: 'Dr. Lakshmi Menon',
    specialty: 'Pediatrics',
    address: '789 Gokulam 3rd Stage, Mysore, Karnataka, India',
    phone: '+91 98765 43212',
    area: 'Mysore',
    conditionsTreated: ['Common Cold', 'Influenza', 'Childhood Vaccinations', 'Developmental Issues', 'Asthma in Children'],
  },
  {
    id: 'doc4',
    name: 'Dr. Vikram Singh',
    specialty: 'Neurology',
    address: '101 Saraswathipuram, Near Fire Station, Mysore, Karnataka, India',
    phone: '+91 98765 43213',
    area: 'Mysore',
    conditionsTreated: ['Migraine', 'Headache', 'Epilepsy', 'Stroke', "Parkinson's Disease", 'Memory Disorders'],
  },
  {
    id: 'doc5',
    name: 'Mysore City Clinic - Dr. Ravi Kumar',
    specialty: 'General Practice',
    address: '202 Vontikoppal Circle, Mysore, Karnataka, India',
    phone: '+91 98765 43214',
    area: 'Mysore',
    conditionsTreated: ['Common Cold', 'Influenza', 'Fatigue', 'Minor Injuries', 'General Check-ups', 'Fever', 'Digestive Issues'],
  },
  {
    id: 'doc6',
    name: 'Dr. Anjali Reddy',
    specialty: 'Endocrinology',
    address: '303 Vijayanagar 2nd Stage, Mysore, Karnataka, India',
    phone: '+91 98765 43215',
    area: 'Mysore',
    conditionsTreated: ['Diabetes', 'Thyroid Disorders', 'Hormonal Imbalances', 'PCOS', 'Osteoporosis'],
  },
  {
    id: 'doc7',
    name: 'Dr. Rohan Gupta',
    specialty: 'Orthopedics',
    address: '505 J.P. Nagar, Near Water Tank, Mysore, Karnataka, India',
    phone: '+91 98765 43216',
    area: 'Mysore',
    conditionsTreated: ['Fractures', 'Joint Pain', 'Arthritis', 'Sports Injuries', 'Back Pain'],
  },
  {
    id: 'doc8',
    name: 'Dr. Meera Desai',
    specialty: 'Ophthalmology',
    address: '606 Yadavagiri, Opp. Park, Mysore, Karnataka, India',
    phone: '+91 98765 43217',
    area: 'Mysore',
    conditionsTreated: ['Cataracts', 'Glaucoma', 'Refractive Errors', 'Eye Infections', 'Dry Eyes'],
  },
  {
    id: 'doc9',
    name: 'Dr. Sameer Patil',
    specialty: 'Psychiatry',
    address: '707 Ramakrishnanagar, Mysore, Karnataka, India',
    phone: '+91 98765 43218',
    area: 'Mysore',
    conditionsTreated: ['Depression', 'Anxiety', 'Stress Management', 'Bipolar Disorder', 'OCD', 'Insomnia'],
  },
  {
    id: 'doc10',
    name: 'Cauvery Heart & MultiSpeciality Hospital',
    specialty: 'Multi-Speciality',
    address: 'No 1, Ring Road, Near LIC Circle, Siddhartha Layout, Mysore, Karnataka, India',
    phone: '+91 821 2466 555',
    area: 'Mysore',
    conditionsTreated: ['Hypertension', 'Diabetes', 'Cardiac Care', 'Neurology', 'General Surgery', 'Headache', 'Fractures'],
  },
  {
    id: 'doc11',
    name: 'Dr. Kavita Iyer',
    specialty: 'Gynecology and Obstetrics',
    address: '818 Chamundipuram, Mysore, Karnataka, India',
    phone: '+91 98765 43219',
    area: 'Mysore',
    conditionsTreated: ['Pregnancy Care', 'Menstrual Disorders', 'PCOS', 'Infertility', 'Menopause'],
  },
  {
    id: 'doc12',
    name: 'Dr. Suresh Nair',
    specialty: 'Pulmonology',
    address: '929 Lakshmipuram, Mysore, Karnataka, India',
    phone: '+91 98765 43220',
    area: 'Mysore',
    conditionsTreated: ['Asthma', 'COPD', 'Pneumonia', 'Bronchitis', 'Sleep Apnea', 'Cough'],
  },
  {
    id: 'doc13',
    name: 'Dr. Aarav Mehta',
    specialty: 'General Practice',
    address: '111 T.K. Layout, 4th Block, Mysore, Karnataka, India',
    phone: '+91 98765 43221',
    area: 'Mysore',
    conditionsTreated: ['General Illness', 'Fever', 'Cough', 'Cold', 'Health Checkup', 'Diabetes Management', 'Fatigue'],
  },
  {
    id: 'doc14',
    name: 'Apollo BGS Hospitals, Mysore',
    specialty: 'Multi-Speciality',
    address: 'Adichunchanagiri Road, Kuvempunagar, Mysore, Karnataka, India',
    phone: '+91 821 2466 000',
    area: 'Mysore',
    conditionsTreated: ['Cardiac Care', 'Orthopedics', 'Neurology', 'Oncology', 'Pediatrics', 'Emergency Care', 'Diabetes'],
  },
  {
    id: 'doc15',
    name: 'Dr. Sunita Prasad',
    specialty: 'ENT Specialist',
    address: '222 Hebbal Industrial Area, Mysore, Karnataka, India',
    phone: '+91 98765 43222',
    area: 'Mysore',
    conditionsTreated: ['Sinusitis', 'Tonsillitis', 'Ear Infections', 'Hearing Loss', 'Vertigo', 'Sore Throat'],
  },
  {
    id: 'doc16',
    name: 'Dr. Rajeshwari Kamal',
    specialty: 'General Practice',
    address: '333 Bogadi Road, Mysore, Karnataka, India',
    phone: '+91 98765 43223',
    area: 'Mysore',
    conditionsTreated: ['Routine Checkups', 'Minor Ailments', 'Vaccinations', 'Hypertension', 'Lifestyle Advice', 'Sleep'],
  },
  {
    id: 'doc17',
    name: 'Manipal Hospital, Mysore',
    specialty: 'Multi-Speciality',
    address: 'No. 85-86, Bangalore-Mysore Ring Road Junction, Bannimantap, Mysore, Karnataka, India',
    phone: '+91 821 2477 000',
    area: 'Mysore',
    conditionsTreated: ['Emergency Care', 'Critical Care', 'Internal Medicine', 'Surgical Specialties', 'Maternity', 'Joint Pain'],
  },
  {
    id: 'doc18',
    name: 'Dr. Fatima Khan',
    specialty: 'Rheumatology',
    address: '444 Niveditha Nagar, Mysore, Karnataka, India',
    phone: '+91 98765 43224',
    area: 'Mysore',
    conditionsTreated: ['Rheumatoid Arthritis', 'Lupus', 'Gout', 'Ankylosing Spondylitis', 'Fibromyalgia'],
  },
  {
    id: 'doc19',
    name: 'Sanjeevini Clinic - Dr. Anand Murthy',
    specialty: 'General Practice',
    address: '555 Dattagalli, 3rd Stage, Mysore, Karnataka, India',
    phone: '+91 98765 43225',
    area: 'Mysore',
    conditionsTreated: ['General Health Issues', 'Diabetes', 'Hypertension', 'Common Infections', 'Preventive Care', 'Minor Injuries'],
  },
  {
    id: 'doc20',
    name: 'Dr. Divya Sree',
    specialty: 'Nephrology',
    address: '666 Srirampura 2nd Stage, Mysore, Karnataka, India',
    phone: '+91 98765 43226',
    area: 'Mysore',
    conditionsTreated: ['Kidney Disease', 'Hypertension related to Kidney', 'Dialysis Care', 'Kidney Stones'],
  },
  {
    id: 'doc21',
    name: 'Arogya Family Clinic - Dr. B. N. Prasad',
    specialty: 'General Practice',
    address: '777 Alanahalli Layout, Mysore, Karnataka, India',
    phone: '+91 98765 43227',
    area: 'Mysore',
    conditionsTreated: ['Family Medicine', 'Chronic Disease Management', 'Allergies', 'Skin Rashes', 'Nutritional Advice'],
  },
  {
    id: 'doc22',
    name: 'Dr. Ishaan Patel',
    specialty: 'Urology',
    address: '888 Kuvempunagar M Block, Mysore, Karnataka, India',
    phone: '+91 98765 43228',
    area: 'Mysore',
    conditionsTreated: ['Kidney Stones', 'Prostate Issues', 'Urinary Tract Infections', 'Male Infertility'],
  },
  {
    id: 'doc23',
    name: 'JSS Hospital',
    specialty: 'Multi-Speciality',
    address: 'Mahatma Gandhi Rd, JSS Medical Institutions Campus, SS Nagar, Mysore, Karnataka, India',
    phone: '+91 821 2335 555',
    area: 'Mysore',
    conditionsTreated: ['Various Specialities', 'Emergency Services', 'Inpatient and Outpatient Care', 'Diagnostics', 'Depression'],
  },
  {
    id: 'doc24',
    name: 'Gokulam Clinic - Dr. Geetha Raj',
    specialty: 'General Practice',
    address: '10 Gokulam Main Road, Gokulam, Mysore, Karnataka, India',
    phone: '+91 98765 43229',
    area: 'Mysore',
    conditionsTreated: ['Common Ailments', 'Diabetes Screening', 'Blood Pressure Monitoring', 'Minor Burns', 'Stress Management'],
  },
  {
    id: 'doc25',
    name: 'Dr. Manjunath Hegde',
    specialty: 'Gastroenterology',
    address: '20 Vijayanagar 4th Stage, Mysore, Karnataka, India',
    phone: '+91 98765 43230',
    area: 'Mysore',
    conditionsTreated: ['Acid Reflux', 'Irritable Bowel Syndrome (IBS)', 'Ulcers', 'Liver Diseases', 'Gallstones', 'Digestive Issues'],
  },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 4);
}

export async function getDoctorsByConditionsAndArea(
  diagnoses: string[],
  area?: string
): Promise<DoctorInfo[]> {
  const normalizedArea = area?.toLowerCase().trim() || '';
  if (normalizedArea && !normalizedArea.includes('mysore') && !normalizedArea.includes('mysuru')) {
    return [];
  }

  const keywords = new Set<string>();
  diagnoses.forEach((diag) => tokenize(diag).forEach((token) => keywords.add(token)));

  if (keywords.size === 0) {
    return mockDoctors.filter((doc) =>
      ['general practice', 'multi-speciality'].includes(doc.specialty.toLowerCase())
    );
  }

  const scored = mockDoctors
    .map((doctor) => {
      const searchable = `${doctor.specialty} ${doctor.conditionsTreated.join(' ')}`.toLowerCase();
      let score = 0;
      keywords.forEach((kw) => {
        if (searchable.includes(kw)) {
          score += doctor.specialty.toLowerCase().includes(kw) ? 3 : 1;
        }
      });
      return { doctor, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return mockDoctors.filter((doc) =>
      ['general practice', 'multi-speciality'].includes(doc.specialty.toLowerCase())
    );
  }

  return scored.map((entry) => entry.doctor);
}
