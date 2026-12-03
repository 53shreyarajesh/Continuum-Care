import { SITE } from '../../content/site';
import { dayAt, dayIso } from '../../lib/dates';
import type {
  Appointment,
  CheckIn,
  CheckInQuestion,
  ImagingStudy,
  MessageThread,
  PatientDocument,
  RecoveryPlan,
  Referral,
  VisitSummary,
} from '../types';
import { RADIOLOGISTS } from './directory';
import { ROSA_ID } from './patients';

// ---------- Visit summaries ----------

export function buildSummaries(appointments: Appointment[]): VisitSummary[] {
  const rosa = appointments.filter((a) => a.patientId === ROSA_ID);
  const er = rosa.find((a) => a.reason.startsWith('Emergency'));
  const list: VisitSummary[] = [
    {
      id: 'vs-rosa-stay',
      patientId: ROSA_ID,
      clinicianId: 'c-reyes',
      date: dayIso(-10),
      title: 'Hospital stay: appendix removed',
      kind: 'Hospital stay',
      summary:
        'You came to the emergency department with pain that started near your belly button and moved to the lower right side. A CT scan showed an inflamed appendix. Dr. Reyes removed it the same morning through three small cuts (laparoscopic surgery). You stayed two nights and went home walking, eating and with your pain under control.',
      diagnoses: ['Acute appendicitis, removed (laparoscopic appendectomy)'],
      plan: [
        'Follow your recovery plan in CareLink each day.',
        'Wound check with Dr. Reyes in about two weeks.',
        'Follow-up with Dr. Okafor about one week after that.',
        'No lifting over 10 pounds for 2 weeks; no driving while taking prescription pain medicine.',
        'Call right away for fever of 101°F or higher, pain that gets worse, or redness or drainage at a cut.',
      ],
      vitals: { bloodPressure: '132/84', heartRate: 78, temperatureF: 98.9 },
    },
    {
      id: 'vs-rosa-er',
      appointmentId: er?.id,
      patientId: ROSA_ID,
      clinicianId: 'c-reyes',
      date: dayIso(-12),
      title: 'Emergency visit: belly pain',
      kind: 'Emergency visit',
      summary:
        'Belly pain for about 18 hours with nausea and a low fever (100.9°F). Tender on the lower right side. Blood tests showed a raised white cell count. CT scan of the belly confirmed appendicitis. Admitted for surgery.',
      diagnoses: ['Acute appendicitis'],
      plan: ['Admitted to the surgical floor', 'IV antibiotics (not penicillin, because of your allergy) and fluids before surgery'],
      vitals: { bloodPressure: '141/88', heartRate: 104, temperatureF: 100.9 },
    },
    {
      id: 'vs-rosa-bp',
      patientId: ROSA_ID,
      clinicianId: 'c-okafor',
      date: dayIso(-120),
      title: 'Video visit: blood pressure check',
      kind: 'Video visit',
      summary: 'Home readings averaged 134/86 over two weeks, a little above goal. We talked about salt in school lunches and evening walks. No change to lisinopril for now.',
      diagnoses: ['High blood pressure, near goal'],
      plan: ['Keep checking at home three mornings a week', 'Recheck at your yearly physical', 'Referral to a dietitian (optional)'],
    },
    {
      id: 'vs-rosa-dental',
      patientId: ROSA_ID,
      clinicianId: 'c-osei',
      date: dayIso(-150),
      title: 'Teeth cleaning and checkup',
      kind: 'Office visit',
      summary: 'Cleaning done. Panoramic X-ray taken. Early wear on the back teeth from grinding at night. No cavities.',
      diagnoses: ['Teeth grinding (bruxism)'],
      plan: ['Night guard fitting offered', 'Next cleaning in 6 months'],
    },
    {
      id: 'vs-rosa-physical',
      patientId: ROSA_ID,
      clinicianId: 'c-okafor',
      date: dayIso(-224),
      title: 'Yearly physical',
      kind: 'Office visit',
      summary:
        'Overall well. Blood pressure 136/86. Thyroid level normal on the current dose. Because your father had colon cancer at 61, screening is due now rather than at 50. Mammogram ordered.',
      diagnoses: ['High blood pressure', 'Underactive thyroid, stable', 'Family history of colon cancer'],
      plan: ['Colonoscopy referral to Digestive Health', 'Screening mammogram', 'Flu and COVID shots in the fall'],
      vitals: { bloodPressure: '136/86', heartRate: 72, temperatureF: 98.2, weightLb: 167 },
    },
  ];

  // A last-visit summary for each of the other patients.
  const others: [string, string, number, string, string[], string[]][] = [
    ['p-brennan', 'Heart failure check', -28, 'Weight steady at 201 lb. Mild ankle swelling. Kidney function stable (eGFR 52).', ['Heart failure, stable', 'Chronic kidney disease 3a'], ['Daily weights; extra furosemide if up 3 lb', 'Heart failure clinic with Dr. Raman']],
    ['p-rahman', 'Asthma follow-up', -90, 'Asthma well controlled through the summer. Peak flow 410 (personal best 430).', ['Moderate persistent asthma'], ['Continue controller inhaler twice daily', 'Flu shot in the fall']],
    ['p-ortega', 'Blood pressure follow-up', -41, 'Office blood pressure 148/94. A1c 6.1%. Discussed salt, alcohol and walking.', ['High blood pressure, not at goal', 'Prediabetes'], ['Nutrition counseling referral', 'Recheck in 6 weeks']],
    ['p-feldman', 'Migraine follow-up', -120, 'About 6 migraine days a month on propranolol. Iron stores improving.', ['Migraine without aura', 'Iron deficiency'], ['Headache diary', 'Neurology follow-up as needed']],
    ['p-watanabe', 'Diabetes check', -88, 'A1c 7.9%, up from 7.2%. Monofilament test: reduced feeling in both feet.', ['Type 2 diabetes, above goal', 'Diabetic nerve changes'], ['Semaglutide continued', 'Podiatry referral', 'Daily foot checks']],
    ['p-voss', 'COPD follow-up', -35, 'Recovering from a flare in October. Oxygen 92% at rest.', ['COPD'], ['Pulmonary rehab referral', 'Night oxygen continued']],
    ['p-gallagher', 'Back pain', -40, 'Pain into the right leg after lifting at work. Strength and reflexes normal. No warning signs.', ['Low back pain with sciatica'], ['Physical therapy referral', 'Light duty note for 2 weeks']],
    ['p-santos', 'Knee pain follow-up', -150, 'Left knee worse on stairs. X-ray shows moderate narrowing on the inner side.', ['Osteoarthritis of both knees'], ['Topical diclofenac', 'Discuss injection next visit']],
    ['p-mehta', 'Reflux follow-up', -200, 'Reflux better on pantoprazole. Ultrasound: fatty liver, no other findings.', ['GERD', 'Fatty liver'], ['Endoscopy referral because of family history', 'Weight and late-meal changes']],
    ['p-oconnell', 'Check after hip replacement', -14, 'Incision healed. Walking with a walker. Mild confusion at night in hospital has cleared.', ['After left hip replacement'], ['Home physical therapy 3 times a week', 'Blood thinner until day 35']],
    ['p-carter', 'Knee injury', -30, 'Twisted right knee playing basketball. Clicking and locking. MRI shows a meniscus tear.', ['Right medial meniscus tear'], ['Orthopedics referral', 'No pivoting sports until seen']],
    ['p-chen', 'Yearly survivorship visit', -60, 'No signs of cancer returning. Mammogram normal. Bone density mildly low.', ['History of breast cancer, in remission'], ['Continue anastrozole', 'Yearly mammogram']],
    ['p-nowak', 'Check after heart stent', -20, 'No chest pain. Cardiac rehab going well. Cholesterol (LDL) 68.', ['Coronary artery disease with stent'], ['Continue all heart medicines', 'Cardiology in 3 months']],
    ['p-haddad', 'Thyroid follow-up', -45, 'Thyroid levels improving on methimazole. Heart rate 96.', ['Graves disease'], ['Recheck labs in 6 weeks']],
    ['p-abernathy', 'Urine infection follow-up', -14, 'Symptoms gone after antibiotics. Daughter present.', ['Recurring urinary infections'], ['Fluids, cranberry not required', 'Call early for new symptoms']],
    ['p-wright', 'Sports physical', -180, 'Cleared for track. Epinephrine pen up to date.', ['Peanut allergy', 'Exercise-induced asthma'], ['Albuterol before practice']],
  ];
  for (const [pid, title, offset, summary, diagnoses, plan] of others) {
    list.push({ id: `vs-${pid}`, patientId: pid, clinicianId: 'c-okafor', date: dayIso(offset), title, kind: 'Office visit', summary, diagnoses, plan });
  }
  return list;
}

// ---------- Referrals ----------

export function buildReferrals(appointments: Appointment[]): Referral[] {
  const find = (pid: string, cid: string) => appointments.find((a) => a.patientId === pid && a.clinicianId === cid && a.status === 'Scheduled')?.id;
  return [
    { id: 'r-rosa-surg', patientId: ROSA_ID, fromClinicianId: 'c-okafor', toSpecialty: 'General surgery', toClinicianId: 'c-reyes', toName: 'Dr. Daniel Reyes', toOrganization: 'Lakeside General Hospital', reason: 'Wound check after appendix surgery', referredOn: dayIso(-10), status: 'Booked', appointmentId: find(ROSA_ID, 'c-reyes') },
    { id: 'r-rosa-gi', patientId: ROSA_ID, fromClinicianId: 'c-okafor', toSpecialty: 'Gastroenterology', toClinicianId: 'c-whitfield', toName: 'Dr. Grace Whitfield', toOrganization: 'Lakeside General Hospital', reason: 'Screening colonoscopy: father had colon cancer at 61', referredOn: dayIso(-224), status: 'Referred', bookBy: dayIso(60), phone: SITE.phone },
    { id: 'r-rosa-diet', patientId: ROSA_ID, fromClinicianId: 'c-okafor', toSpecialty: 'Nutrition', toClinicianId: 'c-brooks', toName: 'Nadia Brooks, RD', toOrganization: 'Lakeside General Hospital', reason: 'Lower-salt eating for blood pressure', referredOn: dayIso(-120), status: 'Referred' },
    { id: 'r-rosa-mammo', patientId: ROSA_ID, fromClinicianId: 'c-okafor', toSpecialty: 'Imaging', toName: 'Lakeside Breast Imaging', toOrganization: 'Lakeside General Hospital', reason: 'Screening mammogram', referredOn: dayIso(-224), status: 'Completed' },
    { id: 'r-carter-ortho', patientId: 'p-carter', fromClinicianId: 'c-okafor', toSpecialty: 'Orthopedics', toClinicianId: 'c-lindqvist', toName: 'Dr. Thomas Lindqvist', toOrganization: 'Lakeside General Hospital', reason: 'Right knee meniscus tear, locking', referredOn: dayIso(-26), status: 'Referred', bookBy: dayIso(-5) },
    { id: 'r-gallagher-pt', patientId: 'p-gallagher', fromClinicianId: 'c-okafor', toSpecialty: 'Physical therapy', toClinicianId: 'c-adeyemi', toName: 'Tolu Adeyemi, PT', toOrganization: 'Lakeside General Hospital', reason: 'Low back pain with sciatica', referredOn: dayIso(-40), status: 'Referred', bookBy: dayIso(-26) },
    { id: 'r-watanabe-pod', patientId: 'p-watanabe', fromClinicianId: 'c-okafor', toSpecialty: 'Podiatry', toName: 'Lakeshore Foot and Ankle', toOrganization: 'Lakeshore Foot and Ankle', reason: 'Diabetic foot care, reduced feeling', referredOn: dayIso(-88), status: 'Referred', bookBy: dayIso(-58), phone: SITE.phone },
    { id: 'r-watanabe-eye', patientId: 'p-watanabe', fromClinicianId: 'c-okafor', toSpecialty: 'Ophthalmology', toName: 'Lakeshore Eye Center', toOrganization: 'Lakeshore Eye Center', reason: 'Yearly diabetic eye exam', referredOn: dayIso(-88), status: 'Completed' },
    { id: 'r-voss-rehab', patientId: 'p-voss', fromClinicianId: 'c-okafor', toSpecialty: 'Pulmonary rehab', toName: 'Lung and Breathing Clinic rehab', toOrganization: 'Lakeside General Hospital', reason: 'COPD after October flare', referredOn: dayIso(-35), status: 'Referred' },
    { id: 'r-ortega-diet', patientId: 'p-ortega', fromClinicianId: 'c-okafor', toSpecialty: 'Nutrition', toClinicianId: 'c-brooks', toName: 'Nadia Brooks, RD', toOrganization: 'Lakeside General Hospital', reason: 'Prediabetes and blood pressure', referredOn: dayIso(-41), status: 'Booked', appointmentId: find('p-ortega', 'c-brooks') },
    { id: 'r-mehta-gi', patientId: 'p-mehta', fromClinicianId: 'c-okafor', toSpecialty: 'Gastroenterology', toClinicianId: 'c-whitfield', toName: 'Dr. Grace Whitfield', toOrganization: 'Lakeside General Hospital', reason: 'Upper endoscopy: reflux and family history of stomach cancer', referredOn: dayIso(-200), status: 'Booked', appointmentId: find('p-mehta', 'c-whitfield') },
    { id: 'r-lindgren-bh', patientId: 'p-lindgren', fromClinicianId: 'c-okafor', toSpecialty: 'Counseling', toName: 'Lakeside Behavioral Health', toOrganization: 'Lakeside General Hospital', reason: 'Anxiety and sleep', referredOn: dayIso(-3), status: 'Referred' },
    { id: 'r-feldman-neuro', patientId: 'p-feldman', fromClinicianId: 'c-okafor', toSpecialty: 'Neurology', toClinicianId: 'c-bell', toName: 'Dr. Marcus Bell', toOrganization: 'Lakeside General Hospital', reason: 'Migraine prevention options', referredOn: dayIso(-75), status: 'Completed' },
    { id: 'r-brennan-cards', patientId: 'p-brennan', fromClinicianId: 'c-okafor', toSpecialty: 'Cardiology', toClinicianId: 'c-raman', toName: 'Dr. Priya Raman', toOrganization: 'Lakeside General Hospital', reason: 'Heart failure clinic', referredOn: dayIso(-400), status: 'Booked', appointmentId: find('p-brennan', 'c-raman') },
  ];
}

// ---------- Imaging and scans ----------

let s = 0;
const study = (patientId: string, s2: Omit<ImagingStudy, 'id' | 'patientId' | 'readBy'> & { readBy?: string }): ImagingStudy => ({
  id: `img-${++s}`,
  patientId,
  readBy: s2.readBy ?? RADIOLOGISTS[s % 2],
  ...s2,
});

export function buildImaging(): ImagingStudy[] {
  s = 0;
  return [
    study(ROSA_ID, { modality: 'CT', bodyPart: 'Abdomen and pelvis', title: 'CT abdomen and pelvis with contrast', date: dayIso(-12), orderedBy: 'Emergency Department', impression: 'Dilated appendix (11 mm) with surrounding inflammation, consistent with acute appendicitis. No abscess or free air.', render: 'ct-abdomen', images: 412 }),
    study(ROSA_ID, { modality: 'X-ray', bodyPart: 'Chest', title: 'Chest X-ray, 1 view', date: dayIso(-12), orderedBy: 'Dr. Daniel Reyes', impression: 'Clear lungs. Normal heart size. Ready for surgery.', render: 'chest-xray', images: 1 }),
    study(ROSA_ID, { modality: 'Dental', bodyPart: 'Teeth and jaw', title: 'Panoramic dental X-ray', date: dayIso(-150), orderedBy: 'Dr. Samuel Osei', readBy: 'Dr. Samuel Osei, DDS', impression: 'Wear on the chewing surfaces of the back teeth. No decay or bone loss. Wisdom teeth previously removed.', render: 'dental-pano', images: 1 }),
    study(ROSA_ID, { modality: 'Report', bodyPart: 'Breast', title: 'Screening mammogram report', date: dayIso(-196), orderedBy: 'Dr. Imani Okafor', impression: 'BI-RADS 1: negative. Routine screening in one year.', render: 'report', images: 4 }),
    study('p-brennan', { modality: 'X-ray', bodyPart: 'Chest', title: 'Chest X-ray, 2 views', date: dayIso(-28), orderedBy: 'Dr. Imani Okafor', impression: 'Mildly enlarged heart. Small fluid at both lung bases. Defibrillator leads in place.', render: 'chest-xray', images: 2 }),
    study('p-brennan', { modality: 'Ultrasound', bodyPart: 'Heart', title: 'Echocardiogram', date: dayIso(-95), orderedBy: 'Dr. Priya Raman', readBy: 'Dr. Priya Raman, Cardiology', impression: 'Left ventricle pumping fraction 35%, unchanged. Mild leak of the mitral valve.', render: 'ultrasound', images: 64 }),
    study('p-brennan', { modality: 'Report', bodyPart: 'Heart rhythm', title: 'Device check report (ICD)', date: dayIso(-62), orderedBy: 'Dr. Priya Raman', readBy: 'Device Clinic', impression: 'Battery 7.2 years. AFib 18% of the time. No shocks delivered.', render: 'report', images: 3 }),
    study('p-rahman', { modality: 'X-ray', bodyPart: 'Chest', title: 'Chest X-ray, 2 views', date: dayIso(-400), orderedBy: 'Dr. Imani Okafor', impression: 'No pneumonia. Lungs slightly overinflated, consistent with asthma.', render: 'chest-xray', images: 2 }),
    study('p-feldman', { modality: 'MRI', bodyPart: 'Head', title: 'MRI brain without contrast', date: dayIso(-70), orderedBy: 'Dr. Marcus Bell', impression: 'Normal brain MRI. No cause for headaches seen.', render: 'ct-head', images: 186 }),
    study('p-watanabe', { modality: 'X-ray', bodyPart: 'Right foot', title: 'X-ray right foot, 3 views', date: dayIso(-88), orderedBy: 'Dr. Imani Okafor', impression: 'No fracture or bone infection. Mild arthritis of the big toe joint.', render: 'hand-xray', images: 3 }),
    study('p-voss', { modality: 'CT', bodyPart: 'Chest', title: 'CT chest, low dose', date: dayIso(-50), orderedBy: 'Dr. Hannah Kim', readBy: RADIOLOGISTS[0], impression: 'Emphysema in both upper lobes. 4 mm nodule, right lower lobe, unchanged from last year.', render: 'ct-abdomen', images: 290 }),
    study('p-voss', { modality: 'X-ray', bodyPart: 'Chest', title: 'Chest X-ray, 1 view', date: dayIso(-62), orderedBy: 'Emergency Department', impression: 'Overinflated lungs. No pneumonia.', render: 'chest-xray', images: 1 }),
    study('p-santos', { modality: 'X-ray', bodyPart: 'Both knees', title: 'X-ray both knees, standing', date: dayIso(-150), orderedBy: 'Dr. Imani Okafor', impression: 'Moderate narrowing of the inner joint space, left more than right. Small bone spurs.', render: 'knee-xray', images: 4 }),
    study('p-mehta', { modality: 'Ultrasound', bodyPart: 'Abdomen', title: 'Ultrasound, upper abdomen', date: dayIso(-205), orderedBy: 'Dr. Imani Okafor', impression: 'Bright liver consistent with fatty liver. Normal gallbladder and pancreas.', render: 'ultrasound', images: 38 }),
    study('p-mehta', { modality: 'Dental', bodyPart: 'Teeth and jaw', title: 'Bitewing dental X-rays', date: dayIso(-300), orderedBy: 'Dr. Samuel Osei', readBy: 'Dr. Samuel Osei, DDS', impression: 'Small cavity, lower left molar. Acid wear on the back teeth, likely from reflux.', render: 'dental-pano', images: 4 }),
    study('p-oconnell', { modality: 'X-ray', bodyPart: 'Left hip', title: 'X-ray left hip after replacement', date: dayIso(-20), orderedBy: 'Dr. Thomas Lindqvist', readBy: RADIOLOGISTS[1], impression: 'Hip replacement in good position. No fracture.', render: 'knee-xray', images: 2 }),
    study('p-carter', { modality: 'MRI', bodyPart: 'Right knee', title: 'MRI right knee without contrast', date: dayIso(-27), orderedBy: 'Dr. Imani Okafor', impression: 'Tear of the back of the inner meniscus with a small flap. Ligaments intact.', render: 'mri-knee', images: 240 }),
    study('p-carter', { modality: 'X-ray', bodyPart: 'Right knee', title: 'X-ray right knee, 3 views', date: dayIso(-30), orderedBy: 'Dr. Imani Okafor', impression: 'No fracture. Small amount of fluid in the joint.', render: 'knee-xray', images: 3 }),
    study('p-chen', { modality: 'Report', bodyPart: 'Breast', title: 'Diagnostic mammogram report', date: dayIso(-64), orderedBy: 'Dr. Imani Okafor', impression: 'Expected changes after surgery and radiation, left breast. No signs of cancer. BI-RADS 2.', render: 'report', images: 6 }),
    study('p-chen', { modality: 'Report', bodyPart: 'Bones', title: 'Bone density (DEXA) report', date: dayIso(-64), orderedBy: 'Dr. Imani Okafor', impression: 'Low bone mass (osteopenia), T-score -1.7 at the hip.', render: 'report', images: 2 }),
    study('p-nowak', { modality: 'Report', bodyPart: 'Heart', title: 'Cardiac catheterization report', date: dayIso(-75), orderedBy: 'Emergency Department', readBy: 'Dr. Priya Raman, Cardiology', impression: '95% blockage of the LAD artery opened with one drug-coated stent. Other arteries with mild disease.', render: 'report', images: 12 }),
    study('p-nowak', { modality: 'Ultrasound', bodyPart: 'Heart', title: 'Echocardiogram', date: dayIso(-72), orderedBy: 'Dr. Priya Raman', readBy: 'Dr. Priya Raman, Cardiology', impression: 'Pumping fraction 50%. Mildly reduced movement of the front wall.', render: 'ultrasound', images: 58 }),
    study('p-abernathy', { modality: 'CT', bodyPart: 'Head', title: 'CT head without contrast', date: dayIso(-330), orderedBy: 'Emergency Department', impression: 'No bleeding or stroke after a fall. Age-related changes.', render: 'ct-head', images: 120 }),
    study('p-gallagher', { modality: 'X-ray', bodyPart: 'Lower back', title: 'X-ray lumbar spine, 2 views', date: dayIso(-40), orderedBy: 'Dr. Imani Okafor', impression: 'Mild disc space narrowing at L5-S1. No fracture.', render: 'report', images: 2 }),
    study('p-wright', { modality: 'X-ray', bodyPart: 'Left wrist', title: 'X-ray left wrist, 3 views', date: dayIso(-500), orderedBy: 'Urgent care', impression: 'No fracture. Soft tissue swelling.', render: 'hand-xray', images: 3 }),
  ];
}

// ---------- Documents ----------

export function buildDocuments(): PatientDocument[] {
  return [
    { id: 'd-1', patientId: ROSA_ID, name: 'Discharge instructions, appendectomy.pdf', category: 'Discharge papers', addedOn: dayIso(-10), addedBy: 'Lakeside General Hospital', sizeKb: 318, mime: 'application/pdf' },
    { id: 'd-2', patientId: ROSA_ID, name: 'Insurance card, front and back.jpg', category: 'Insurance', addedOn: dayIso(-300), addedBy: 'You', sizeKb: 842, mime: 'image/jpeg' },
    { id: 'd-3', patientId: ROSA_ID, name: 'Home blood pressure log, November.pdf', category: 'Medical history', addedOn: dayIso(-20), addedBy: 'You', sizeKb: 96, mime: 'application/pdf' },
    { id: 'd-4', patientId: ROSA_ID, name: 'Vaccination record.pdf', category: 'Medical history', addedOn: dayIso(-410), addedBy: 'You', sizeKb: 212, mime: 'application/pdf' },
    { id: 'd-5', patientId: ROSA_ID, name: 'Thyroid blood test (TSH), May.pdf', category: 'Lab result', addedOn: dayIso(-224), addedBy: 'Lakeside General Hospital', sizeKb: 74, mime: 'application/pdf' },
  ];
}

// ---------- Messages ----------

let m = 0;
const msg = (from: 'patient' | 'clinician' | 'staff', authorName: string, sentAt: string, body: string, read = true) => ({
  id: `msg-${++m}`,
  from,
  authorName,
  sentAt,
  body,
  readByPatient: from === 'patient' ? true : read,
  readByClinician: from === 'patient' ? read : true,
});

export function buildThreads(): MessageThread[] {
  m = 0;
  return [
    {
      id: 't-rosa-ibuprofen',
      patientId: ROSA_ID,
      clinicianId: 'c-okafor',
      subject: 'Ibuprofen and my blood pressure',
      messages: [
        msg('patient', 'Rosa Delgado', dayAt(-3, '19:48'), 'Hi Dr. Okafor. The surgery team sent me home with ibuprofen. I read that it can raise blood pressure. My readings this week were 138/88 and 141/90. Should I keep taking it?', true),
        msg('staff', 'Janet Mills, RN, for Dr. Okafor', dayAt(-2, '10:12'), 'Hi Rosa, thank you for checking. Dr. Okafor says to use acetaminophen first and only take ibuprofen if the pain is not controlled, for no more than a few more days. Keep your lisinopril the same. Please log your readings and bring them to your visit next week.', false),
      ],
    },
    {
      id: 't-rosa-incision',
      patientId: ROSA_ID,
      clinicianId: 'c-reyes',
      subject: 'Photo of my incision',
      messages: [
        msg('patient', 'Rosa Delgado', dayAt(-6, '08:31'), 'Good morning. The cut at my belly button is a little pink at the edges. Is that normal? There is no drainage and no fever this morning (98.7).'),
        msg('clinician', 'Dr. Daniel Reyes', dayAt(-6, '12:05'), 'Thanks for the update, Rosa. A thin pink rim is common while it heals. Keep it clean and dry and let it air out. If the pink spreads, it gets warm or hard, or you see pus, send a message or call the surgery clinic the same day. See you at your wound check.'),
      ],
    },
    {
      id: 't-rosa-records',
      patientId: ROSA_ID,
      clinicianId: 'c-okafor',
      subject: 'Your hospital documents are ready',
      messages: [msg('staff', 'Patient Services, Lakeside General', dayAt(-9, '15:20'), 'Your discharge instructions and visit summary from your hospital stay are now in My Records. You can also print them from there.')],
    },
    {
      id: 't-brennan-weight',
      patientId: 'p-brennan',
      clinicianId: 'c-okafor',
      subject: 'Weight up this week',
      messages: [msg('patient', 'Walter Brennan', dayAt(0, '07:52'), 'Dr. Okafor, my weight was 205 this morning. It was 201 on Saturday. I took the extra water pill yesterday like the plan says. Breathing is okay sitting down. See you at 8:30.', false)],
    },
    {
      id: 't-rahman-refill',
      patientId: 'p-rahman',
      clinicianId: 'c-okafor',
      subject: 'Albuterol refill',
      messages: [msg('patient', 'Aisha Rahman', dayAt(-1, '21:14'), 'Could you send a refill of my albuterol to the Harbor Street pharmacy? I am down to the last few puffs. I will be in tomorrow morning too.', false)],
    },
    {
      id: 't-haddad-heart',
      patientId: 'p-haddad',
      clinicianId: 'c-okafor',
      subject: 'Heart racing at night',
      messages: [msg('patient', 'Fatima Haddad', dayAt(-1, '06:40'), 'The racing heart woke me up again last night, about 15 minutes. It settled after propranolol. Should I take it every night instead of as needed?', false)],
    },
    {
      id: 't-oconnell-walker',
      patientId: 'p-oconnell',
      clinicianId: 'c-okafor',
      subject: 'From Sean (son): mom’s leg',
      messages: [msg('patient', "Sean O'Connell for Peggy", dayAt(0, '06:58'), 'Mom says her left calf feels tight and it looks bigger than the right this morning. She is doing her shots. Should we wait for the physical therapist or bring her in?', false)],
    },
    {
      id: 't-chen-thanks',
      patientId: 'p-chen',
      clinicianId: 'c-okafor',
      subject: 'Bone density results',
      messages: [
        msg('patient', 'Mei Chen', dayAt(-8, '12:30'), 'Thank you for calling about my bone density. I started the calcium again and will add walking at lunch.'),
        msg('clinician', 'Dr. Imani Okafor', dayAt(-7, '08:15'), 'That sounds like a great plan, Mei. We will recheck in two years.'),
      ],
    },
    {
      id: 't-gallagher-pt',
      patientId: 'p-gallagher',
      clinicianId: 'c-okafor',
      subject: 'Physical therapy',
      messages: [
        msg('patient', 'Owen Gallagher', dayAt(-12, '17:02'), 'Nobody from physical therapy has called me yet. Is there a number I should call?'),
        msg('staff', 'Janet Mills, RN, for Dr. Okafor', dayAt(-11, '09:30'), `Hi Owen, the referral is in. The demo contact for Rehabilitation is ${SITE.phone}.`),
      ],
    },
  ];
}

// ---------- Recovery ----------

export function buildRecoveryPlans(appointments: Appointment[]): RecoveryPlan[] {
  const followUp = appointments.find((a) => a.patientId === ROSA_ID && a.clinicianId === 'c-okafor' && a.status === 'Scheduled');
  return [
    {
      id: 'rp-rosa',
      patientId: ROSA_ID,
      title: 'Recovering from appendix surgery',
      dischargedOn: dayIso(-10),
      fromStay: 'Lakeside General Hospital, 2 nights',
      clinicianId: 'c-reyes',
      followUpAppointmentId: followUp?.id,
      phases: [
        { label: 'Days 1 to 7', fromDay: 1, toDay: 7, goals: ['Rest, with short walks around the house every 2 hours while awake', 'Shower after 48 hours; pat the cuts dry', 'Soft, simple foods, then back to normal as you feel ready'] },
        { label: 'Days 8 to 14', fromDay: 8, toDay: 14, goals: ['Walk 10 to 15 minutes, three times a day', 'No lifting over 10 pounds (a full laundry basket)', 'Stop prescription pain medicine; acetaminophen if needed'] },
        { label: 'Days 15 to 28', fromDay: 15, toDay: 28, goals: ['Back to work if your surgeon agrees at the wound check', 'Build up to your usual walks', 'Heavier lifting only after your surgeon clears you'] },
      ],
      daily: [
        { id: 'st-levo', time: 'Morning', text: 'Take levothyroxine with water', detail: '30 to 60 minutes before breakfast, as always.' },
        { id: 'st-incision', time: 'Morning', text: 'Look at your three small cuts', detail: 'Clean and dry is good. Note any new redness, warmth or drainage.', untilDay: 21 },
        { id: 'st-walk', time: 'Midday', text: 'Walk for 10 to 15 minutes', detail: 'Around the block or the house. Rest if it pulls.' },
        { id: 'st-water', time: 'Any time', text: 'Drink 6 to 8 glasses of water', detail: 'Helps with healing and keeps you regular.' },
        { id: 'st-lift', time: 'Any time', text: 'Nothing heavier than 10 pounds', detail: 'About a gallon of milk. Ask for help with groceries and laundry.', untilDay: 14 },
        { id: 'st-lisinopril', time: 'Morning', text: 'Take lisinopril and check your blood pressure', detail: 'Write the reading in your check-in.' },
        { id: 'st-checkin', time: 'Evening', text: 'Take your temperature and do today’s check-in', detail: 'Two minutes. Your care team sees anything that looks off.' },
      ],
      warningSigns: [
        { text: 'Fever of 101°F (38.3°C) or higher', urgent: true },
        { text: 'Belly pain that is getting worse instead of better', urgent: true },
        { text: 'Redness spreading from a cut, warmth, or pus', urgent: true },
        { text: 'Vomiting, or you cannot keep fluids down', urgent: true },
        { text: 'Belly that is swollen and hard', urgent: true },
        { text: 'No bowel movement for 3 days', urgent: false },
        { text: 'Pain medicine is not helping enough to walk', urgent: false },
      ],
    },
    {
      id: 'rp-oconnell',
      patientId: 'p-oconnell',
      title: 'Recovering from hip replacement',
      dischargedOn: dayIso(-18),
      fromStay: 'Lakeside General Hospital, 3 nights',
      clinicianId: 'c-lindqvist',
      phases: [
        { label: 'Weeks 1 to 2', fromDay: 1, toDay: 14, goals: ['Walker at all times', 'Hip precautions: no bending past 90 degrees'] },
        { label: 'Weeks 3 to 6', fromDay: 15, toDay: 42, goals: ['Home physical therapy 3 times a week', 'Blood thinner shots until day 35'] },
      ],
      daily: [
        { id: 'st-shot', time: 'Evening', text: 'Blood thinner injection', untilDay: 35 },
        { id: 'st-pt', time: 'Midday', text: 'Do your hip exercises' },
        { id: 'st-checkin', time: 'Evening', text: 'Do today’s check-in' },
      ],
      warningSigns: [
        { text: 'Swelling, pain or warmth in a calf', urgent: true },
        { text: 'Sudden shortness of breath or chest pain: call 911', urgent: true },
        { text: 'Fever of 101°F or higher', urgent: true },
      ],
    },
  ];
}

export const CHECKIN_QUESTIONS: Record<string, CheckInQuestion[]> = {
  'rp-rosa': [
    { id: 'redness', text: 'Any new redness, warmth or drainage at a cut?', flagWhen: 'yes', flagText: 'New redness, warmth or drainage at an incision' },
    { id: 'nausea', text: 'Any vomiting, or trouble keeping fluids down?', flagWhen: 'yes', flagText: 'Vomiting or trouble keeping fluids down' },
    { id: 'eating', text: 'Are you eating and drinking about normally?', flagWhen: 'no', flagText: 'Not eating or drinking normally' },
    { id: 'bowel', text: 'Bowel movement in the last 2 days?', flagWhen: 'no', flagText: 'No bowel movement in 2 days' },
  ],
  'rp-oconnell': [
    { id: 'calf', text: 'Any swelling, pain or warmth in either calf?', flagWhen: 'yes', flagText: 'Calf swelling or pain' },
    { id: 'breath', text: 'Any shortness of breath?', flagWhen: 'yes', flagText: 'Shortness of breath' },
    { id: 'walker', text: 'Walking with your walker as usual?', flagWhen: 'no', flagText: 'Walking less than usual' },
  ],
};

export function flagCheckIn(planId: string, pain: number, temp: number | undefined, answers: Record<string, 'yes' | 'no'>, lastPain?: number): string[] {
  const flags: string[] = [];
  if (temp !== undefined && temp >= 100.4) flags.push(`Temperature ${temp.toFixed(1)}°F`);
  if (pain >= 7) flags.push(`Pain ${pain} out of 10`);
  else if (lastPain !== undefined && pain - lastPain >= 3) flags.push(`Pain up from ${lastPain} to ${pain}`);
  for (const q of CHECKIN_QUESTIONS[planId] ?? []) if (answers[q.id] === q.flagWhen) flags.push(q.flagText);
  return flags;
}

export function buildCheckIns(): CheckIn[] {
  const list: CheckIn[] = [];
  const rosaPain = [6, 5, 5, 5, 4, 4, 3, 3, 3];
  rosaPain.forEach((pain, i) => {
    const offset = -9 + i; // day 1 .. day 9 of recovery, up to yesterday
    const temp = i === 3 ? 100.6 : [99.1, 98.9, 99.0, 100.6, 98.8, 98.6, 98.7, 98.4, 98.6][i];
    const answers = { redness: 'no', nausea: 'no', eating: i < 2 ? 'no' : 'yes', bowel: i < 5 ? 'no' : 'yes' } as Record<string, 'yes' | 'no'>;
    list.push({
      id: `ci-rosa-${i}`,
      patientId: ROSA_ID,
      date: dayIso(offset),
      at: dayAt(offset, '20:15'),
      painScore: pain,
      temperatureF: temp,
      answers,
      flags: flagCheckIn('rp-rosa', pain, temp, answers, i ? rosaPain[i - 1] : undefined),
      reviewedAt: dayAt(offset + 1, '09:00'),
    });
  });
  list.push(
    { id: 'ci-po-1', patientId: 'p-oconnell', date: dayIso(-1), at: dayAt(-1, '19:40'), painScore: 4, temperatureF: 98.4, answers: { calf: 'no', breath: 'no', walker: 'yes' }, flags: [], reviewedAt: dayAt(0, '08:00') },
    { id: 'ci-po-2', patientId: 'p-oconnell', date: dayIso(0), at: dayAt(0, '07:05'), painScore: 6, temperatureF: 99.0, answers: { calf: 'yes', breath: 'no', walker: 'yes' }, note: 'Left calf tight, looks bigger than the right.', flags: ['Calf swelling or pain'] },
  );
  return list;
}
