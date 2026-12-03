import { addDays, dayAt, isoDateTime, startOfToday } from '../../lib/dates';
import type { Appointment, PrepSummary, VisitPrep } from '../types';
import { LOCATIONS } from './directory';
import { ROSA_ID } from './patients';

// Appointments and visit prep submissions, generated relative to today so the
// demo always looks current.

let n = 0;
const appt = (
  patientId: string,
  clinicianId: string,
  offset: number,
  time: string,
  reason: string,
  extra: Partial<Appointment> = {},
): Appointment => {
  const start = dayAt(offset, time);
  return {
    id: `a-${++n}`,
    patientId,
    clinicianId,
    organizationId: clinicianId === 'c-osei' ? 'org-northside' : 'org-lakeside',
    start,
    minutes: 30,
    kind: 'In person',
    reason,
    location: LOCATIONS[clinicianId] ?? 'Lakeside General Hospital',
    status: offset < 0 ? 'Completed' : 'Scheduled',
    ...extra,
  };
};

// What each of Dr. Okafor's patients usually comes in for, to fill the calendar.
const REASONS: Record<string, string[]> = {
  'p-brennan': ['Heart failure check', 'Diabetes and kidney labs review'],
  'p-rahman': ['Asthma follow-up', 'Inhaler review'],
  'p-ortega': ['Blood pressure follow-up', 'Prediabetes check'],
  'p-feldman': ['Migraine follow-up', 'Iron level review'],
  'p-watanabe': ['Diabetes check', 'Foot exam'],
  'p-voss': ['COPD follow-up', 'Bone density results'],
  'p-gallagher': ['Back pain follow-up'],
  'p-santos': ['Knee pain follow-up', 'Weight and reflux check'],
  'p-mehta': ['Reflux follow-up', 'Liver ultrasound results'],
  'p-lindgren': ['New patient: sleep and anxiety'],
  'p-oconnell': ['Check after hip replacement'],
  'p-carter': ['Knee injury follow-up'],
  'p-chen': ['Yearly survivorship visit'],
  'p-nowak': ['Check after heart stent'],
  'p-haddad': ['Thyroid follow-up'],
  'p-abernathy': ['Medicine review', 'Urine infection follow-up'],
  'p-wright': ['Sports physical'],
};
const PANEL = Object.keys(REASONS);
const SLOTS = ['08:30', '09:00', '09:40', '10:20', '11:00', '13:00', '13:40', '14:20', '15:00', '15:40'];

// Deterministic pseudo-random numbers, so the schedule is stable within a day.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildSchedule(): { appointments: Appointment[]; preps: VisitPrep[] } {
  n = 0;
  const appointments: Appointment[] = [];

  // Rosa Delgado, the demo patient.
  const rosaFollowUp = appt(ROSA_ID, 'c-okafor', 6, '09:40', 'Follow-up after hospital stay');
  const rosaPostOp = appt(ROSA_ID, 'c-reyes', 2, '14:15', 'Wound check after appendix surgery', { minutes: 20 });
  appointments.push(
    rosaFollowUp,
    rosaPostOp,
    appt(ROSA_ID, 'c-osei', 34, '08:00', 'Teeth cleaning and checkup', { minutes: 60 }),
    appt(ROSA_ID, 'c-reyes', -12, '06:10', 'Emergency visit: belly pain', { location: 'Emergency Department', minutes: 240 }),
    appt(ROSA_ID, 'c-okafor', -120, '16:20', 'Blood pressure check', { kind: 'Video', location: 'Video visit', minutes: 20 }),
    appt(ROSA_ID, 'c-osei', -150, '08:00', 'Teeth cleaning and checkup', { minutes: 60 }),
    appt(ROSA_ID, 'c-okafor', -224, '10:20', 'Yearly physical', { minutes: 40 }),
  );

  // Dr. Okafor's day today, hand-written so the provider home reads well.
  const today: [string, string, string, Partial<Appointment>?][] = [
    ['p-brennan', '08:30', 'Heart failure check'],
    ['p-rahman', '09:00', 'Asthma follow-up'],
    ['p-ortega', '09:40', 'Blood pressure follow-up'],
    ['p-feldman', '10:20', 'Migraine follow-up'],
    ['p-watanabe', '11:00', 'Diabetes check'],
    ['p-voss', '13:00', 'COPD follow-up', { kind: 'Video', location: 'Video visit' }],
    ['p-gallagher', '13:40', 'Back pain follow-up'],
    ['p-santos', '14:20', 'Knee pain follow-up'],
    ['p-mehta', '15:00', 'Reflux follow-up'],
    ['p-lindgren', '15:40', 'New patient: sleep and anxiety', { minutes: 40 }],
  ];
  const now = new Date();
  for (const [pid, time, reason, extra] of today) {
    const a = appt(pid, 'c-okafor', 0, time, reason, extra);
    const [h, m] = time.split(':').map(Number);
    if (h * 60 + m + a.minutes < now.getHours() * 60 + now.getMinutes()) a.status = 'Completed';
    appointments.push(a);
  }

  // Fill the rest of Dr. Okafor's calendar, two weeks back and three ahead.
  const base = startOfToday();
  for (let offset = -14; offset <= 21; offset++) {
    if (offset === 0) continue;
    const day = addDays(base, offset).getDay();
    if (day === 0 || day === 6) continue;
    const r = rng(offset * 7919 + 17);
    const count = 6 + Math.floor(r() * 4);
    const slots = [...SLOTS].sort(() => r() - 0.5).slice(0, count).sort();
    for (const time of slots) {
      if (offset === 6 && time === '09:40') continue; // Rosa's slot
      const pid = PANEL[Math.floor(r() * PANEL.length)];
      const reasons = REASONS[pid];
      const extra: Partial<Appointment> = r() < 0.15 ? { kind: 'Video', location: 'Video visit' } : {};
      const a = appt(pid, 'c-okafor', offset, time, reasons[Math.floor(r() * reasons.length)], extra);
      if (offset < 0 && r() < 0.05) a.status = 'No-show';
      appointments.push(a);
    }
  }

  // Specialist visits that referrals point at.
  appointments.push(
    appt('p-ortega', 'c-brooks', 9, '10:00', 'Nutrition counseling', { minutes: 45 }),
    appt('p-mehta', 'c-whitfield', 18, '07:30', 'Upper endoscopy', { minutes: 60 }),
    appt('p-brennan', 'c-raman', 11, '13:30', 'Heart failure clinic'),
    appt('p-feldman', 'c-bell', -60, '11:00', 'Migraine consult', { minutes: 45 }),
  );

  // ---- Visit prep submissions ----
  const preps: VisitPrep[] = [];
  const submit = (a: Appointment, summary: PrepSummary, hoursBefore: number, reviewed = false) => {
    let at = new Date(a.start);
    at.setHours(at.getHours() - hoursBefore);
    // Never sent in the future: fall back to yesterday evening.
    if (at.getTime() > Date.now()) {
      at = new Date();
      at.setDate(at.getDate() - 1);
      at.setHours(19, 12, 0, 0);
    }
    const p: VisitPrep = {
      id: `prep-${a.id}`,
      appointmentId: a.id,
      patientId: a.patientId,
      clinicianId: a.clinicianId,
      submittedAt: isoDateTime(at),
      answers: emptyAnswers(),
      summary,
      reviewedAt: reviewed ? isoDateTime(at) : undefined,
    };
    a.prepId = p.id;
    preps.push(p);
  };

  submit(rosaPostOp, PREP_SUMMARIES[`${ROSA_ID}-postop`], 30);

  const todays = appointments.filter((a) => a.clinicianId === 'c-okafor' && a.start.startsWith(dayAt(0).slice(0, 10)));
  const withPrep = new Set(['p-brennan', 'p-rahman', 'p-feldman', 'p-watanabe', 'p-gallagher', 'p-mehta', 'p-lindgren']);
  for (const a of todays) {
    if (withPrep.has(a.patientId)) submit(a, PREP_SUMMARIES[a.patientId], 14 + (a.patientId.length % 5) * 9, a.status === 'Completed');
  }

  // Some upcoming patients have already filled theirs in.
  const upcoming = appointments.filter((a) => a.clinicianId === 'c-okafor' && a.status === 'Scheduled' && a.patientId !== ROSA_ID && !a.start.startsWith(dayAt(0).slice(0, 10)));
  for (const a of upcoming) {
    const days = (new Date(a.start).getTime() - Date.now()) / 86_400_000;
    if (days < 5 && PREP_SUMMARIES[a.patientId] && a.id.length % 2 === 0) submit(a, PREP_SUMMARIES[a.patientId], 40);
  }

  return { appointments, preps };
}

export function emptyAnswers(): VisitPrep['answers'] {
  return {
    symptoms: {},
    pain: {},
    followUps: {},
    medications: [],
    newMedications: '',
    sideEffects: '',
    hesitantTopics: [],
    hesitantNote: '',
    ownWords: '',
  };
}

const S = (s: Partial<PrepSummary>): PrepSummary => ({
  attention: [],
  symptoms: [],
  pain: [],
  details: [],
  medications: [],
  topics: [],
  ownWords: '',
  ...s,
});

export const PREP_SUMMARIES: Record<string, PrepSummary> = {
  [`${ROSA_ID}-postop`]: S({
    overall: 'A bit better',
    symptoms: ['Tiredness', 'Trouble sleeping'],
    pain: [{ area: 'Belly', score: 3 }],
    details: ['Pain is around the belly button incision, worse when getting out of bed.', 'No fever since day 4. Highest reading 100.6°F on day 4.', 'Bowel movements back to normal since day 6.'],
    medications: ['Taking acetaminophen about twice a day', 'Stopped ibuprofen on day 7'],
    topics: ['When can I lift my grandson (about 25 lb)?', 'When can I go back to work?'],
    ownWords: 'Mostly I feel okay. The middle incision pulls when I stand up and I am tired by mid-afternoon. I want to make sure it is healing right before I go back to the library.',
  }),
  'p-brennan': S({
    overall: 'A bit worse',
    attention: ['Weight up 4 lb in 3 days (201 to 205 lb)', 'Short of breath walking to the mailbox; needs 2 pillows to sleep'],
    symptoms: ['Shortness of breath', 'Ankle swelling', 'Tiredness'],
    pain: [],
    details: ['Breathing: worse with activity, not at rest.', 'Ankles swollen by evening, both sides.', 'Took an extra furosemide on Sunday as his plan says.'],
    medications: ['Taking all medicines as prescribed', 'Ran out of metformin for 2 days last week'],
    topics: ['Cost of sacubitril and valsartan went up in January'],
    ownWords: 'My wife says I look puffy. I have been eating more soup than usual, maybe that is it.',
  }),
  'p-rahman': S({
    overall: 'A bit worse',
    attention: ['Using rescue inhaler 4 to 5 times a week, up from once'],
    symptoms: ['Cough', 'Wheezing', 'Trouble sleeping'],
    pain: [{ area: 'Chest', score: 2 }],
    details: ['Chest tightness when running in cold air.', 'Wakes up coughing about 2 nights a week.', 'No fever.'],
    medications: ['Controller inhaler: sometimes misses the evening dose'],
    topics: ['Moving into an apartment with a cat in January'],
    ownWords: 'Cold weather is the main trigger. I want to keep running this winter.',
  }),
  'p-feldman': S({
    overall: 'About the same',
    attention: ['10 headache days last month, up from 6'],
    symptoms: ['Headache', 'Nausea', 'Trouble sleeping'],
    pain: [{ area: 'Head', score: 7 }],
    details: ['Headaches build slowly, one side, throbbing; same as her usual migraines.', 'No sudden "worst headache", no weakness or vision loss.', 'Worse after night shifts.'],
    medications: ['Sumatriptan helps within an hour', 'Propranolol: sometimes forgets on work nights'],
    topics: ['Would like a work note for fewer back-to-back night shifts'],
    ownWords: 'I think the night shifts are doing it. Is there anything besides propranolol I could try?',
  }),
  'p-watanabe': S({
    overall: 'About the same',
    attention: ['Small blister on right big toe he did not feel'],
    symptoms: ['Numbness or tingling'],
    pain: [],
    details: ['Home sugars 140 to 190 before breakfast.', 'Blister noticed 4 days ago, no redness spreading, no fever.', 'Numbness in both feet up to the ankles, unchanged.'],
    medications: ['Semaglutide: some nausea the day after the dose'],
    topics: ['Podiatry referral never got booked'],
    ownWords: 'My wife found the blister. I did not feel it at all, which worries me.',
  }),
  'p-gallagher': S({
    overall: 'A bit better',
    symptoms: ['Back pain'],
    pain: [{ area: 'Back', score: 5 }, { area: 'Joints or muscles', score: 4 }],
    details: ['Pain runs into the right buttock and thigh, not below the knee.', 'No numbness in the groin, no bladder or bowel changes.', 'Better when walking, worse sitting in the truck.'],
    medications: ['Naproxen most days', 'Stopped cyclobenzaprine: too drowsy'],
    topics: ['Physical therapy referral: never heard back'],
    ownWords: 'Better than last month but I still cannot sit through a full shift.',
  }),
  'p-mehta': S({
    overall: 'About the same',
    symptoms: ['Heartburn', 'Changes in appetite'],
    pain: [{ area: 'Belly', score: 3 }],
    details: ['Burning after dinner most nights, sour taste at night.', 'No trouble swallowing, no black stools, no weight loss.'],
    medications: ['Pantoprazole every morning'],
    topics: ['Father had stomach cancer: wants to know if he needs a scope'],
    ownWords: 'I eat late because of work calls with India. Is the fatty liver serious?',
  }),
  'p-lindgren': S({
    overall: 'A bit worse',
    symptoms: ['Trouble sleeping', 'Tiredness'],
    pain: [],
    details: ['Falls asleep around 3 am, up at 8 for class.', 'Racing thoughts at night, worry about graduating.'],
    medications: ['Melatonin 5 mg, bought over the counter'],
    topics: ['Mood or stress', 'Alcohol or substances'],
    ownWords: 'I have never really talked to a doctor about anxiety. I am not sure where to start.',
  }),
  'p-ortega': S({
    overall: 'About the same',
    symptoms: ['Headache'],
    pain: [{ area: 'Head', score: 3 }],
    details: ['Home blood pressure 142 to 150 over 90 to 96, mornings.'],
    medications: ['Taking both blood pressure medicines'],
    topics: ['Money for medications'],
    ownWords: 'Quiero saber si hay una pastilla más barata.',
  }),
  'p-voss': S({
    overall: 'About the same',
    attention: ['Oxygen at home reads 89 to 91% on room air in the morning'],
    symptoms: ['Shortness of breath', 'Cough'],
    pain: [],
    details: ['More mucus, white to light yellow, for 5 days.'],
    medications: ['Rescue inhaler about 3 times a day'],
    topics: ['Feels lonely since her daughter moved'],
    ownWords: 'I do not want to go back in the hospital like last March.',
  }),
  'p-haddad': S({
    overall: 'A bit better',
    symptoms: ['Fast heartbeat', 'Trouble sleeping'],
    pain: [],
    details: ['Racing heart at night 2 to 3 times a week, lasts 10 minutes.'],
    medications: ['Methimazole daily', 'Propranolol about 3 times a week'],
    topics: [],
    ownWords: 'Better than before but I still feel shaky some afternoons.',
  }),
  'p-nowak': S({
    overall: 'A bit better',
    symptoms: ['Tiredness'],
    pain: [],
    details: ['No chest pain in rehab. Walking 30 minutes on the treadmill.'],
    medications: ['Taking all heart medicines; some bruising on arms'],
    topics: ['When can he go back to climbing ladders at work?'],
    ownWords: 'Not one cigarette since the hospital.',
  }),
};
