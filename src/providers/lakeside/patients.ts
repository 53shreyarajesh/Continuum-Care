import { dayIso } from '../../lib/dates';
import type { Allergy, Condition, FamilyHistoryItem, Insurance, Medication, Patient, Surgery } from '../types';

// Fictional patients of Lakeside General Hospital. Any resemblance to real
// people is a coincidence. Emails use example.com, which is reserved.

type Seed = Omit<Patient, 'organizationId' | 'immunizations' | 'insurance' | 'address' | 'email' | 'language'> & {
  street: string;
  city?: string;
  zip?: string;
  language?: string;
  plan: keyof typeof PLANS;
  memberSuffix: string;
  immunizations?: Patient['immunizations'];
};

const PLANS = {
  glm: { carrier: 'Great Lakes Mutual Health', plan: 'PPO Silver 2500', prefix: 'GLM', rxBin: '610279', copay: '$25 primary care, $50 specialist' },
  lhp: { carrier: 'Lakeshore Health Partners', plan: 'HMO Choice', prefix: 'LHP', rxBin: '004336', copay: '$20 primary care, $40 specialist' },
  hap: { carrier: 'Harbor Advantage Plus', plan: 'Medicare Advantage PPO', prefix: 'HAP', rxBin: '015581', copay: '$0 primary care, $35 specialist' },
  hl: { carrier: 'Healthy Lakes Medicaid', plan: 'Healthy Lakes Plan', prefix: 'HLM', rxBin: '009893', copay: '$0' },
  net: { carrier: 'Northline Employers Trust', plan: 'Open Access Gold', prefix: 'NET', rxBin: '003858', copay: '$15 primary care, $30 specialist' },
} as const;

const med = (
  id: string,
  name: string,
  dose: string,
  instructions: string,
  purpose: string,
  started: string,
  status: Medication['status'] = 'Active',
  prescriberId = 'c-okafor',
  endsOn?: string,
): Medication => ({ id, name, dose, instructions, purpose, started, status, prescriberId, endsOn });

const cond = (name: string, since: string, status: Condition['status'] = 'Managed', note?: string): Condition => ({ name, since, status, note });
const fam = (relative: string, condition: string, note?: string): FamilyHistoryItem => ({ relative, condition, note });
const allergy = (substance: string, reaction: string, severity: Allergy['severity'] = 'Moderate'): Allergy => ({ substance, reaction, severity });
const surg = (name: string, date: string, where = 'Lakeside General Hospital'): Surgery => ({ name, date, where });

function build(s: Seed): Patient {
  const plan = PLANS[s.plan];
  const insurance: Insurance = {
    id: `ins-${s.id}`,
    carrier: plan.carrier,
    plan: plan.plan,
    memberId: `${plan.prefix} ${s.memberSuffix}`,
    groupNumber: s.plan === 'hap' || s.plan === 'hl' ? 'Individual' : `00${s.memberSuffix.replace(/\D/g, '').slice(0, 5)}`,
    subscriber: `${s.firstName} ${s.lastName}`,
    relationship: 'Self',
    rxBin: plan.rxBin,
    copay: plan.copay,
    primary: true,
    cardOnFile: true,
  };
  const { street, city, zip, plan: _plan, memberSuffix: _m, language, immunizations, ...rest } = s;
  return {
    ...rest,
    organizationId: 'org-lakeside',
    email: `${s.firstName}.${s.lastName}`.toLowerCase().replace(/[^a-z.]/g, '') + '@example.com',
    address: { line1: street, city: city ?? 'Lakeside', state: 'MI', zip: zip ?? '49116' },
    language: language ?? 'English',
    insurance: [insurance],
    immunizations: immunizations ?? [
      { name: 'Influenza, seasonal', date: dayIso(-58) },
      { name: 'COVID-19, 2026 to 2027 formula', date: dayIso(-58) },
      { name: 'Tdap', date: '2021-06-11' },
    ],
  };
}

export const ROSA_ID = 'p-rosa';

const seeds: Seed[] = [
  {
    id: ROSA_ID,
    mrn: 'LGH-0048213',
    firstName: 'Rosa',
    lastName: 'Delgado',
    dateOfBirth: '1979-04-18',
    sex: 'Female',
    pronouns: 'she/her',
    phone: '(269) 555-0118',
    street: '1142 Willow Bend Court',
    language: 'English and Spanish',
    emergencyContact: { name: 'Miguel Delgado', relationship: 'Husband', phone: '(269) 555-0119' },
    primaryClinicianId: 'c-okafor',
    allergies: [allergy('Penicillin', 'Hives and itching'), allergy('Adhesive bandages', 'Skin redness', 'Mild')],
    conditions: [
      cond('High blood pressure', '2019', 'Managed', 'Home readings mostly 128 to 136 over 80 to 86.'),
      cond('Underactive thyroid (hypothyroidism)', '2016', 'Managed'),
      cond('Seasonal allergies', '2005', 'Managed'),
      cond('Appendicitis', dayIso(-12).slice(0, 7), 'Resolved', 'Appendix removed by laparoscopy.'),
    ],
    surgeries: [surg('Laparoscopic appendectomy', dayIso(-12)), surg('Cesarean delivery', '2009-08-03', 'Bronson Lakeview Hospital')],
    familyHistory: [
      fam('Father', 'Colon cancer', 'Diagnosed at 61, treated, living.'),
      fam('Mother', 'Type 2 diabetes and high blood pressure'),
      fam('Sister', 'Underactive thyroid'),
      fam('Maternal grandmother', 'Stroke', 'At 78.'),
    ],
    medications: [
      med('m-rosa-1', 'Lisinopril', '10 mg tablet', '1 tablet by mouth every morning', 'Blood pressure', '2019-05-02'),
      med('m-rosa-2', 'Levothyroxine', '75 mcg tablet', '1 tablet every morning, 30 to 60 minutes before breakfast', 'Thyroid', '2016-09-14'),
      med('m-rosa-3', 'Acetaminophen', '500 mg tablet', '2 tablets every 6 hours as needed for pain. No more than 6 tablets a day.', 'Pain after surgery', dayIso(-10), 'As needed', 'c-reyes', dayIso(4)),
      med('m-rosa-4', 'Ibuprofen', '400 mg tablet', '1 tablet every 8 hours with food, only if acetaminophen is not enough', 'Pain after surgery', dayIso(-10), 'As needed', 'c-reyes', dayIso(4)),
      med('m-rosa-5', 'Docusate sodium', '100 mg capsule', '1 capsule twice a day while taking pain medicine', 'Prevent constipation', dayIso(-10), 'Active', 'c-reyes', dayIso(4)),
      med('m-rosa-6', 'Cetirizine', '10 mg tablet', '1 tablet a day as needed in spring and fall', 'Allergies', '2015-04-01', 'As needed'),
    ],
    vitals: { takenOn: dayIso(-10), bloodPressure: '132/84', heartRate: 78, temperatureF: 98.9, weightLb: 164, heightIn: 64, oxygen: 98 },
    social: ['Works as a school librarian', 'Never smoked', 'One glass of wine a week', 'Walks the dog most evenings'],
    summary: 'Recovering from appendix surgery 12 days ago; high blood pressure, thyroid.',
    plan: 'glm',
    memberSuffix: '48213-776-01',
  },
  {
    id: 'p-brennan', mrn: 'LGH-0011582', firstName: 'Walter', lastName: 'Brennan', dateOfBirth: '1952-02-09', sex: 'Male', pronouns: 'he/him', phone: '(269) 555-0124',
    street: '27 Orchard Lane', emergencyContact: { name: 'Joan Brennan', relationship: 'Wife', phone: '(269) 555-0125' }, primaryClinicianId: 'c-okafor',
    allergies: [allergy('Sulfa drugs', 'Rash')],
    conditions: [cond('Heart failure with reduced pumping (EF 35%)', '2022', 'Active'), cond('Atrial fibrillation', '2021'), cond('Type 2 diabetes', '2014'), cond('Chronic kidney disease, stage 3a', '2023')],
    surgeries: [surg('Pacemaker and defibrillator (ICD) placement', '2023-03-17'), surg('Right knee replacement', '2016-10-05')],
    familyHistory: [fam('Father', 'Heart attack', 'At 64.'), fam('Brother', 'Heart failure')],
    medications: [
      med('m-wb-1', 'Sacubitril and valsartan', '49/51 mg tablet', '1 tablet twice a day', 'Heart failure', '2023-04-02', 'Active', 'c-raman'),
      med('m-wb-2', 'Metoprolol succinate', '50 mg tablet', '1 tablet every morning', 'Heart rate and heart failure', '2021-08-11', 'Active', 'c-raman'),
      med('m-wb-3', 'Apixaban', '5 mg tablet', '1 tablet twice a day', 'Prevent stroke (AFib)', '2021-08-11', 'Active', 'c-raman'),
      med('m-wb-4', 'Furosemide', '40 mg tablet', '1 tablet every morning; 2 if weight is up 3 lb overnight', 'Fluid', '2022-06-20', 'Active', 'c-raman'),
      med('m-wb-5', 'Metformin', '500 mg tablet', '1 tablet twice a day with meals', 'Diabetes', '2014-11-03'),
    ],
    vitals: { takenOn: dayIso(-28), bloodPressure: '118/70', heartRate: 66, temperatureF: 97.8, weightLb: 201, heightIn: 70, oxygen: 95 },
    social: ['Retired machinist', 'Quit smoking in 1998', 'Lives with wife'],
    summary: 'Heart failure, AFib, diabetes. Weighs himself daily.', plan: 'hap', memberSuffix: '1158-204-77',
    immunizations: [{ name: 'Influenza, high dose', date: dayIso(-61) }, { name: 'Pneumococcal (PCV20)', date: '2024-10-02' }, { name: 'Shingles (2 doses)', date: '2022-05-19' }],
  },
  {
    id: 'p-rahman', mrn: 'LGH-0072340', firstName: 'Aisha', lastName: 'Rahman', dateOfBirth: '1992-07-23', sex: 'Female', pronouns: 'she/her', phone: '(269) 555-0131',
    street: '308 Lakeview Terrace, Apt 4', emergencyContact: { name: 'Farid Rahman', relationship: 'Brother', phone: '(269) 555-0132' }, primaryClinicianId: 'c-okafor',
    allergies: [allergy('Cats', 'Wheezing, itchy eyes'), allergy('Aspirin', 'Wheezing', 'Severe')],
    conditions: [cond('Asthma, moderate persistent', 'Childhood', 'Active'), cond('Allergic rhinitis', '2010')],
    surgeries: [],
    familyHistory: [fam('Mother', 'Asthma'), fam('Father', 'High cholesterol')],
    medications: [
      med('m-ar-1', 'Budesonide and formoterol inhaler', '160/4.5 mcg', '2 puffs twice a day, rinse mouth after', 'Asthma control', '2023-02-01'),
      med('m-ar-2', 'Albuterol inhaler', '90 mcg', '2 puffs every 4 hours as needed for wheezing', 'Rescue inhaler', '2019-01-15', 'As needed'),
      med('m-ar-3', 'Fluticasone nasal spray', '50 mcg', '2 sprays each side once a day', 'Allergies', '2022-04-10'),
    ],
    vitals: { takenOn: dayIso(-90), bloodPressure: '112/72', heartRate: 74, temperatureF: 98.2, weightLb: 138, heightIn: 65, oxygen: 98 },
    social: ['Graduate student, chemistry', 'Never smoked', 'Runs three times a week'],
    summary: 'Asthma; using rescue inhaler more since the cold weather.', plan: 'net', memberSuffix: '72340-118-02',
  },
  {
    id: 'p-ortega', mrn: 'LGH-0039917', firstName: 'Luis', lastName: 'Ortega', dateOfBirth: '1974-11-30', sex: 'Male', pronouns: 'he/him', phone: '(269) 555-0136',
    street: '1920 Pine Hollow Road', city: 'Bridgman', zip: '49106', language: 'Spanish', emergencyContact: { name: 'Carmen Ortega', relationship: 'Wife', phone: '(269) 555-0137' }, primaryClinicianId: 'c-okafor',
    allergies: [],
    conditions: [cond('High blood pressure', '2018', 'Active', 'Not at goal on two medicines.'), cond('High cholesterol', '2018'), cond('Prediabetes', '2024', 'Active')],
    surgeries: [surg('Hernia repair, left groin', '2011-02-22')],
    familyHistory: [fam('Father', 'Stroke', 'At 66.'), fam('Mother', 'Type 2 diabetes')],
    medications: [
      med('m-lo-1', 'Amlodipine', '10 mg tablet', '1 tablet a day', 'Blood pressure', '2018-07-09'),
      med('m-lo-2', 'Losartan', '50 mg tablet', '1 tablet a day', 'Blood pressure', '2020-03-12'),
      med('m-lo-3', 'Atorvastatin', '40 mg tablet', '1 tablet at bedtime', 'Cholesterol', '2018-07-09'),
    ],
    vitals: { takenOn: dayIso(-41), bloodPressure: '148/94', heartRate: 82, temperatureF: 98.4, weightLb: 214, heightIn: 68, oxygen: 97 },
    social: ['Owns a landscaping business', 'Former smoker, quit 2019', 'Two to three beers on weekends'],
    summary: 'Blood pressure not at goal; prediabetes. Prefers Spanish.', plan: 'lhp', memberSuffix: '39917-552-01',
  },
  {
    id: 'p-feldman', mrn: 'LGH-0081266', firstName: 'Hannah', lastName: 'Feldman', dateOfBirth: '1997-03-05', sex: 'Female', pronouns: 'she/her', phone: '(269) 555-0141',
    street: '64 Beacon Street', emergencyContact: { name: 'Ruth Feldman', relationship: 'Mother', phone: '(269) 555-0142' }, primaryClinicianId: 'c-okafor',
    allergies: [],
    conditions: [cond('Migraine without aura', '2015', 'Active', 'About 6 headache days a month.'), cond('Iron deficiency', '2025', 'Managed')],
    surgeries: [surg('Wisdom teeth removal', '2016-06-14', 'Northside Dental')],
    familyHistory: [fam('Mother', 'Migraine'), fam('Aunt', 'Migraine')],
    medications: [
      med('m-hf-1', 'Sumatriptan', '50 mg tablet', '1 tablet at the start of a migraine; may repeat once after 2 hours', 'Migraine', '2019-09-30', 'As needed', 'c-bell'),
      med('m-hf-2', 'Propranolol ER', '60 mg capsule', '1 capsule every evening', 'Migraine prevention', '2025-02-18', 'Active', 'c-bell'),
      med('m-hf-3', 'Ferrous sulfate', '325 mg tablet', '1 tablet every other day with orange juice', 'Iron', '2025-06-01'),
    ],
    vitals: { takenOn: dayIso(-120), bloodPressure: '108/68', heartRate: 64, temperatureF: 98.1, weightLb: 129, heightIn: 66, oxygen: 99 },
    social: ['Nurse on night shifts', 'Never smoked', 'Coffee 3 cups a day'],
    summary: 'Migraines, more frequent on night shifts.', plan: 'glm', memberSuffix: '81266-004-01',
  },
  {
    id: 'p-watanabe', mrn: 'LGH-0027705', firstName: 'Kenji', lastName: 'Watanabe', dateOfBirth: '1965-08-14', sex: 'Male', pronouns: 'he/him', phone: '(269) 555-0146',
    street: '3301 Shoreline Drive', emergencyContact: { name: 'Emi Watanabe', relationship: 'Wife', phone: '(269) 555-0147' }, primaryClinicianId: 'c-okafor',
    allergies: [allergy('Shellfish', 'Lip swelling', 'Severe')],
    conditions: [cond('Type 2 diabetes', '2012', 'Active', 'A1c 7.9% last quarter.'), cond('Diabetic nerve changes in both feet', '2021'), cond('High cholesterol', '2012')],
    surgeries: [],
    familyHistory: [fam('Father', 'Type 2 diabetes'), fam('Mother', 'Breast cancer')],
    medications: [
      med('m-kw-1', 'Metformin ER', '1000 mg tablet', '1 tablet twice a day with meals', 'Diabetes', '2012-05-21'),
      med('m-kw-2', 'Semaglutide', '1 mg pen', '1 injection once a week, Sundays', 'Diabetes and weight', '2025-08-03'),
      med('m-kw-3', 'Rosuvastatin', '20 mg tablet', '1 tablet a day', 'Cholesterol', '2016-01-11'),
      med('m-kw-4', 'Gabapentin', '300 mg capsule', '1 capsule at bedtime', 'Foot tingling', '2021-10-02'),
    ],
    vitals: { takenOn: dayIso(-88), bloodPressure: '126/78', heartRate: 72, temperatureF: 98.0, weightLb: 187, heightIn: 67, oxygen: 98 },
    social: ['High school math teacher', 'Never smoked', 'Gardens on weekends'],
    summary: 'Diabetes with foot nerve changes; A1c up to 7.9%.', plan: 'net', memberSuffix: '27705-310-01',
  },
  {
    id: 'p-voss', mrn: 'LGH-0009431', firstName: 'Eleanor', lastName: 'Voss', dateOfBirth: '1958-12-01', sex: 'Female', pronouns: 'she/her', phone: '(269) 555-0151',
    street: '12 Heron Point', city: 'Stevensville', zip: '49127', emergencyContact: { name: 'Clara Voss-Martin', relationship: 'Daughter', phone: '(269) 555-0152' }, primaryClinicianId: 'c-okafor',
    allergies: [allergy('Codeine', 'Vomiting')],
    conditions: [cond('COPD', '2017', 'Active', 'Uses 2 liters of oxygen at night.'), cond('Osteoporosis', '2020'), cond('Anxiety', '2018')],
    surgeries: [surg('Left wrist fracture repair', '2020-01-28')],
    familyHistory: [fam('Mother', 'Osteoporosis'), fam('Father', 'Lung cancer', 'Smoker.')],
    medications: [
      med('m-ev-1', 'Tiotropium inhaler', '2.5 mcg', '2 puffs once a day', 'COPD', '2017-11-20', 'Active', 'c-kim'),
      med('m-ev-2', 'Albuterol inhaler', '90 mcg', '2 puffs every 4 to 6 hours as needed', 'Rescue inhaler', '2017-11-20', 'As needed', 'c-kim'),
      med('m-ev-3', 'Alendronate', '70 mg tablet', '1 tablet every Monday morning with a full glass of water', 'Bone strength', '2020-03-02'),
      med('m-ev-4', 'Sertraline', '50 mg tablet', '1 tablet a day', 'Anxiety', '2018-09-17'),
    ],
    vitals: { takenOn: dayIso(-35), bloodPressure: '128/76', heartRate: 88, temperatureF: 98.3, weightLb: 121, heightIn: 63, oxygen: 92 },
    social: ['Retired bookkeeper', 'Smoked for 30 years, quit 2017', 'Lives alone with a cat'],
    summary: 'COPD on night oxygen; two flare-ups this year.', plan: 'hap', memberSuffix: '0943-118-55',
  },
  {
    id: 'p-gallagher', mrn: 'LGH-0090148', firstName: 'Owen', lastName: 'Gallagher', dateOfBirth: '1990-05-27', sex: 'Male', pronouns: 'he/him', phone: '(269) 555-0156',
    street: '455 Ferry Street', emergencyContact: { name: 'Megan Gallagher', relationship: 'Wife', phone: '(269) 555-0157' }, primaryClinicianId: 'c-okafor',
    allergies: [],
    conditions: [cond('Low back pain with right leg pain', dayIso(-40).slice(0, 7), 'Active'), cond('Mild sleep apnea', '2024')],
    surgeries: [surg('ACL reconstruction, right knee', '2012-09-10', 'Lakeside General Hospital')],
    familyHistory: [fam('Father', 'Back surgery')],
    medications: [
      med('m-og-1', 'Naproxen', '500 mg tablet', '1 tablet twice a day with food for up to 2 weeks', 'Back pain', dayIso(-40), 'As needed'),
      med('m-og-2', 'Cyclobenzaprine', '5 mg tablet', '1 tablet at bedtime as needed for spasm', 'Back spasm', dayIso(-40), 'As needed'),
    ],
    vitals: { takenOn: dayIso(-40), bloodPressure: '124/80', heartRate: 70, temperatureF: 98.6, weightLb: 226, heightIn: 73, oxygen: 98 },
    social: ['Warehouse supervisor, lifts boxes', 'Never smoked', 'Plays rec-league hockey'],
    summary: 'Back pain into the right leg for 6 weeks; PT referral.', plan: 'lhp', memberSuffix: '90148-021-03',
  },
  {
    id: 'p-santos', mrn: 'LGH-0033872', firstName: 'Beatriz', lastName: 'Santos', dateOfBirth: '1962-09-19', sex: 'Female', pronouns: 'she/her', phone: '(269) 555-0161',
    street: '780 Cherry Street', language: 'Portuguese and English', emergencyContact: { name: 'Paulo Santos', relationship: 'Son', phone: '(269) 555-0162' }, primaryClinicianId: 'c-okafor',
    allergies: [allergy('Latex', 'Itchy rash', 'Mild')],
    conditions: [cond('Osteoarthritis, both knees', '2019', 'Active', 'Left worse than right.'), cond('Obesity', '2015'), cond('Acid reflux', '2017')],
    surgeries: [surg('Gallbladder removal', '2014-04-03')],
    familyHistory: [fam('Mother', 'Osteoarthritis', 'Both hips replaced.'), fam('Father', 'High blood pressure')],
    medications: [
      med('m-bs-1', 'Diclofenac gel', '1% gel', 'Apply to knees up to 4 times a day', 'Knee pain', '2023-01-09', 'As needed'),
      med('m-bs-2', 'Omeprazole', '20 mg capsule', '1 capsule before breakfast', 'Reflux', '2017-06-12'),
      med('m-bs-3', 'Acetaminophen', '650 mg ER tablet', '1 tablet up to 3 times a day', 'Knee pain', '2021-05-20', 'As needed'),
    ],
    vitals: { takenOn: dayIso(-150), bloodPressure: '134/82', heartRate: 76, temperatureF: 98.2, weightLb: 212, heightIn: 62, oxygen: 98 },
    social: ['Bakery owner, on her feet all day', 'Never smoked'],
    summary: 'Knee osteoarthritis; considering injections or a surgical opinion.', plan: 'glm', memberSuffix: '33872-640-01',
  },
  {
    id: 'p-mehta', mrn: 'LGH-0064519', firstName: 'Arjun', lastName: 'Mehta', dateOfBirth: '1976-01-08', sex: 'Male', pronouns: 'he/him', phone: '(269) 555-0166',
    street: '219 Sandpiper Way', emergencyContact: { name: 'Kavya Mehta', relationship: 'Wife', phone: '(269) 555-0167' }, primaryClinicianId: 'c-okafor',
    allergies: [],
    conditions: [cond('Acid reflux (GERD)', '2020', 'Active'), cond('Fatty liver', '2024', 'Active', 'Seen on ultrasound.')],
    surgeries: [],
    familyHistory: [fam('Father', 'Stomach cancer', 'At 70.'), fam('Mother', 'Type 2 diabetes')],
    medications: [med('m-am-1', 'Pantoprazole', '40 mg tablet', '1 tablet before breakfast', 'Reflux', '2020-10-01')],
    vitals: { takenOn: dayIso(-200), bloodPressure: '130/84', heartRate: 74, temperatureF: 98.3, weightLb: 189, heightIn: 69, oxygen: 98 },
    social: ['Software engineer', 'Never smoked', 'Late dinners most nights'],
    summary: 'Reflux despite daily medicine; fatty liver on ultrasound.', plan: 'net', memberSuffix: '64519-882-01',
  },
  {
    id: 'p-lindgren', mrn: 'LGH-0097320', firstName: 'Nora', lastName: 'Lindgren', dateOfBirth: '2002-10-11', sex: 'Female', pronouns: 'she/they', phone: '(269) 555-0171',
    street: '15 College Avenue, Unit 2B', emergencyContact: { name: 'Erik Lindgren', relationship: 'Father', phone: '(269) 555-0172' }, primaryClinicianId: 'c-okafor',
    allergies: [],
    conditions: [cond('Trouble sleeping', '2026', 'Active'), cond('Anxiety', '2026', 'Active')],
    surgeries: [],
    familyHistory: [fam('Mother', 'Depression'), fam('Father', 'High blood pressure')],
    medications: [],
    vitals: { takenOn: dayIso(-400), bloodPressure: '110/70', heartRate: 80, temperatureF: 98.4, weightLb: 140, heightIn: 67, oxygen: 99 },
    social: ['Senior at Lakeside College', 'Vapes on weekends'],
    summary: 'New patient. Sleep and anxiety.', plan: 'glm', memberSuffix: '97320-551-04',
  },
  {
    id: 'p-oconnell', mrn: 'LGH-0004487', firstName: 'Margaret', lastName: "O'Connell", preferredName: 'Peggy', dateOfBirth: '1947-06-22', sex: 'Female', pronouns: 'she/her', phone: '(269) 555-0176',
    street: '5 Lighthouse Road', emergencyContact: { name: "Sean O'Connell", relationship: 'Son', phone: '(269) 555-0177' }, primaryClinicianId: 'c-okafor',
    allergies: [allergy('Morphine', 'Confusion')],
    conditions: [cond('Left hip replacement, recovering', dayIso(-21).slice(0, 7), 'Active'), cond('High blood pressure', '2005'), cond('Mild memory changes', '2024')],
    surgeries: [surg('Left total hip replacement', dayIso(-21)), surg('Cataract surgery, both eyes', '2019-03-11', 'Lakeshore Eye Center')],
    familyHistory: [fam('Sister', 'Dementia')],
    medications: [
      med('m-po-1', 'Enoxaparin', '40 mg injection', 'Once a day for 35 days after surgery', 'Prevent blood clots', dayIso(-20), 'Active', 'c-lindqvist', dayIso(15)),
      med('m-po-2', 'Hydrochlorothiazide', '25 mg tablet', '1 tablet every morning', 'Blood pressure', '2005-01-01'),
      med('m-po-3', 'Acetaminophen', '500 mg tablet', '2 tablets every 8 hours', 'Hip pain', dayIso(-20), 'Active', 'c-lindqvist'),
    ],
    vitals: { takenOn: dayIso(-19), bloodPressure: '138/80', heartRate: 72, temperatureF: 98.1, weightLb: 148, heightIn: 62, oxygen: 96 },
    social: ['Retired piano teacher', 'Son checks on her daily', 'Uses a walker since surgery'],
    summary: 'Three weeks after left hip replacement; walker at home.', plan: 'hap', memberSuffix: '0448-771-20',
  },
  {
    id: 'p-carter', mrn: 'LGH-0058821', firstName: 'DeShawn', lastName: 'Carter', dateOfBirth: '1985-12-17', sex: 'Male', pronouns: 'he/him', phone: '(269) 555-0181',
    street: '902 Riverside Drive', emergencyContact: { name: 'Tasha Carter', relationship: 'Wife', phone: '(269) 555-0182' }, primaryClinicianId: 'c-okafor',
    allergies: [],
    conditions: [cond('Right knee meniscus tear', dayIso(-30).slice(0, 7), 'Active'), cond('Sickle cell trait', 'Birth', 'Managed')],
    surgeries: [],
    familyHistory: [fam('Mother', 'Sickle cell trait'), fam('Father', 'Prostate cancer', 'At 58.')],
    medications: [med('m-dc-1', 'Ibuprofen', '600 mg tablet', '1 tablet every 8 hours with food as needed', 'Knee pain', dayIso(-30), 'As needed')],
    vitals: { takenOn: dayIso(-30), bloodPressure: '122/78', heartRate: 62, temperatureF: 98.4, weightLb: 198, heightIn: 72, oxygen: 99 },
    social: ['High school basketball coach', 'Never smoked'],
    summary: 'Torn meniscus, right knee. Orthopedics referral not yet booked.', plan: 'lhp', memberSuffix: '58821-390-01',
  },
  {
    id: 'p-chen', mrn: 'LGH-0041190', firstName: 'Mei', lastName: 'Chen', dateOfBirth: '1971-04-02', sex: 'Female', pronouns: 'she/her', phone: '(269) 555-0186',
    street: '48 Dunes Edge Lane', language: 'English and Mandarin', emergencyContact: { name: 'David Chen', relationship: 'Husband', phone: '(269) 555-0187' }, primaryClinicianId: 'c-okafor',
    allergies: [],
    conditions: [cond('Breast cancer, left, treated', '2021', 'Resolved', 'Surgery and radiation; no sign of return.'), cond('Low thyroid after radiation', '2022')],
    surgeries: [surg('Left breast lumpectomy', '2021-05-06')],
    familyHistory: [fam('Mother', 'Breast cancer', 'At 64.'), fam('Aunt', 'Ovarian cancer')],
    medications: [
      med('m-mc-1', 'Anastrozole', '1 mg tablet', '1 tablet a day', 'Lower chance of cancer returning', '2021-09-01'),
      med('m-mc-2', 'Levothyroxine', '50 mcg tablet', '1 tablet every morning before breakfast', 'Thyroid', '2022-03-15'),
      med('m-mc-3', 'Calcium and vitamin D', '600 mg / 800 IU', '1 tablet twice a day', 'Bone strength', '2021-09-01'),
    ],
    vitals: { takenOn: dayIso(-60), bloodPressure: '118/74', heartRate: 68, temperatureF: 97.9, weightLb: 131, heightIn: 63, oxygen: 99 },
    social: ['Accountant', 'Never smoked', 'Yoga twice a week'],
    summary: 'Breast cancer survivor, five years out; yearly imaging.', plan: 'glm', memberSuffix: '41190-232-01',
  },
  {
    id: 'p-nowak', mrn: 'LGH-0019843', firstName: 'Tomasz', lastName: 'Nowak', dateOfBirth: '1968-03-28', sex: 'Male', pronouns: 'he/him', phone: '(269) 555-0191',
    street: '617 Elm Street', language: 'Polish and English', emergencyContact: { name: 'Anna Nowak', relationship: 'Wife', phone: '(269) 555-0192' }, primaryClinicianId: 'c-okafor',
    allergies: [allergy('Iodine contrast dye', 'Hives')],
    conditions: [cond('Heart attack, treated with a stent', dayIso(-75).slice(0, 7), 'Active'), cond('High cholesterol', '2015'), cond('Former smoker', '2025', 'Resolved')],
    surgeries: [surg('Coronary stent, LAD artery', dayIso(-75))],
    familyHistory: [fam('Father', 'Heart attack', 'At 55.'), fam('Brother', 'Heart attack', 'At 59.')],
    medications: [
      med('m-tn-1', 'Aspirin', '81 mg tablet', '1 tablet a day', 'Heart', dayIso(-74), 'Active', 'c-raman'),
      med('m-tn-2', 'Ticagrelor', '90 mg tablet', '1 tablet twice a day for 12 months', 'Keep the stent open', dayIso(-74), 'Active', 'c-raman'),
      med('m-tn-3', 'Atorvastatin', '80 mg tablet', '1 tablet at bedtime', 'Cholesterol', dayIso(-74), 'Active', 'c-raman'),
      med('m-tn-4', 'Metoprolol tartrate', '25 mg tablet', '1 tablet twice a day', 'Heart', dayIso(-74), 'Active', 'c-raman'),
    ],
    vitals: { takenOn: dayIso(-20), bloodPressure: '122/76', heartRate: 60, temperatureF: 98.0, weightLb: 192, heightIn: 70, oxygen: 98 },
    social: ['Electrician', 'Quit smoking after the heart attack', 'In cardiac rehab, 3 days a week'],
    summary: 'Heart attack and stent 10 weeks ago; in cardiac rehab.', plan: 'glm', memberSuffix: '19843-415-01',
  },
  {
    id: 'p-haddad', mrn: 'LGH-0052296', firstName: 'Fatima', lastName: 'Haddad', dateOfBirth: '1981-08-09', sex: 'Female', pronouns: 'she/her', phone: '(269) 555-0196',
    street: '1300 Marina Boulevard', language: 'Arabic and English', emergencyContact: { name: 'Omar Haddad', relationship: 'Husband', phone: '(269) 555-0197' }, primaryClinicianId: 'c-okafor',
    allergies: [],
    conditions: [cond('Overactive thyroid (Graves disease)', '2025', 'Active'), cond('Iron deficiency', '2023')],
    surgeries: [],
    familyHistory: [fam('Sister', 'Graves disease'), fam('Mother', 'Underactive thyroid')],
    medications: [
      med('m-fh-1', 'Methimazole', '10 mg tablet', '1 tablet a day', 'Thyroid', '2025-11-04'),
      med('m-fh-2', 'Propranolol', '10 mg tablet', '1 tablet up to 3 times a day as needed for racing heart', 'Heart rate', '2025-11-04', 'As needed'),
    ],
    vitals: { takenOn: dayIso(-45), bloodPressure: '126/72', heartRate: 96, temperatureF: 98.8, weightLb: 126, heightIn: 64, oxygen: 99 },
    social: ['Pharmacist', 'Never smoked', 'Two children'],
    summary: 'Graves disease; heart rate still high on methimazole.', plan: 'lhp', memberSuffix: '52296-090-01',
  },
  {
    id: 'p-abernathy', mrn: 'LGH-0002261', firstName: 'Ruth', lastName: 'Abernathy', dateOfBirth: '1941-11-14', sex: 'Female', pronouns: 'she/her', phone: '(269) 555-0102',
    street: 'Harborview Senior Living, Room 214', emergencyContact: { name: 'Linda Abernathy', relationship: 'Daughter', phone: '(269) 555-0103' }, primaryClinicianId: 'c-okafor',
    allergies: [allergy('Penicillin', 'Swelling of the throat', 'Severe')],
    conditions: [cond('Atrial fibrillation', '2015'), cond('Macular degeneration', '2018'), cond('Recurring urinary infections', '2024', 'Active')],
    surgeries: [surg('Hysterectomy', '1988-05-02', 'Mercy Hospital')],
    familyHistory: [fam('Brother', 'Heart failure')],
    medications: [
      med('m-ra-1', 'Apixaban', '2.5 mg tablet', '1 tablet twice a day', 'Prevent stroke (AFib)', '2019-01-04', 'Active', 'c-raman'),
      med('m-ra-2', 'Diltiazem ER', '120 mg capsule', '1 capsule a day', 'Heart rate', '2015-06-30', 'Active', 'c-raman'),
      med('m-ra-3', 'Vitamin D3', '1000 IU', '1 tablet a day', 'Bones', '2018-01-01'),
    ],
    vitals: { takenOn: dayIso(-14), bloodPressure: '142/78', heartRate: 84, temperatureF: 98.6, weightLb: 118, heightIn: 61, oxygen: 95 },
    social: ['Lives in assisted living', 'Daughter manages appointments'],
    summary: 'Age 85, AFib; urine infection in October.', plan: 'hap', memberSuffix: '0226-099-11',
  },
  {
    id: 'p-wright', mrn: 'LGH-0101957', firstName: 'Jamal', lastName: 'Wright', dateOfBirth: '2007-02-03', sex: 'Male', pronouns: 'he/him', phone: '(269) 555-0106',
    street: '24 Spruce Court', emergencyContact: { name: 'Denise Wright', relationship: 'Mother', phone: '(269) 555-0107' }, primaryClinicianId: 'c-okafor',
    allergies: [allergy('Peanuts', 'Throat tightness', 'Severe')],
    conditions: [cond('Peanut allergy', 'Childhood', 'Active', 'Carries epinephrine.'), cond('Exercise-induced asthma', '2019')],
    surgeries: [],
    familyHistory: [fam('Mother', 'Asthma')],
    medications: [
      med('m-jw-1', 'Epinephrine auto-injector', '0.3 mg', 'Use in thigh for a severe allergic reaction, then call 911', 'Severe allergy', '2015-08-01', 'As needed'),
      med('m-jw-2', 'Albuterol inhaler', '90 mcg', '2 puffs 15 minutes before exercise', 'Asthma', '2019-04-12', 'As needed'),
    ],
    vitals: { takenOn: dayIso(-180), bloodPressure: '116/70', heartRate: 58, temperatureF: 98.3, weightLb: 172, heightIn: 74, oxygen: 99 },
    social: ['College freshman, runs track'],
    summary: 'Peanut allergy, exercise asthma. Sports physical.', plan: 'lhp', memberSuffix: '01957-773-02',
  },
];

export const PATIENTS: Patient[] = seeds.map(build);
