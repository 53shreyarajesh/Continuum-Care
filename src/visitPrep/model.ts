// My Visit Prep: the questions, the rules that decide which follow-ups appear,
// and the summary that goes to the care team.
//
// Baseline questions are always asked. Follow-ups appear only when an earlier
// answer calls for them (for example, belly pain of 8 or more), and low scores
// skip them entirely.

import type { Medication, PrepSummary, VisitPrepAnswers, YesNo } from '../providers/types';

export const SYMPTOMS: { id: string; label: string }[] = [
  { id: 'fever', label: 'Fever or chills' },
  { id: 'cough', label: 'Cough' },
  { id: 'breath', label: 'Shortness of breath' },
  { id: 'chestPain', label: 'Chest pain or pressure' },
  { id: 'headache', label: 'Headaches' },
  { id: 'nausea', label: 'Nausea or vomiting' },
  { id: 'dizzy', label: 'Dizziness or feeling faint' },
  { id: 'tired', label: 'More tired than usual' },
  { id: 'sleep', label: 'Trouble sleeping' },
  { id: 'appetite', label: 'Change in appetite' },
  { id: 'swelling', label: 'Swelling in legs or ankles' },
  { id: 'mood', label: 'Feeling down, worried or anxious' },
];

export const PAIN_AREAS: { id: string; label: string; hint: string }[] = [
  { id: 'head', label: 'Head', hint: 'Headache, face, jaw' },
  { id: 'chest', label: 'Chest', hint: 'Front of the chest, ribs' },
  { id: 'belly', label: 'Belly', hint: 'Stomach and abdomen' },
  { id: 'back', label: 'Back', hint: 'Upper or lower back' },
  { id: 'joints', label: 'Joints or muscles', hint: 'Knees, hips, shoulders, hands' },
];

export const OVERALL = ['Much better', 'A bit better', 'About the same', 'A bit worse', 'Much worse'] as const;

export const HESITANT_TOPICS = [
  'Mood or stress',
  'Sleep',
  'Sexual health',
  'Alcohol or substances',
  'Paying for medicines or care',
  'Memory or confusion',
  'Safety at home',
  'Something else',
];

export type QuestionType = 'yesno' | 'choice' | 'multi';

export interface FollowUpQuestion {
  id: string;
  text: string;
  type: QuestionType;
  options?: string[];
  /** Short label used in the summary, e.g. "Pain moved to lower right". */
  short: string;
}

export interface FollowUpGroup {
  id: string;
  title: string;
  why: string; // shown to the patient: why these questions appeared
  applies: (a: VisitPrepAnswers) => boolean;
  questions: FollowUpQuestion[];
}

const yes = (a: VisitPrepAnswers, id: string) => a.symptoms[id] === 'yes';
const pain = (a: VisitPrepAnswers, id: string) => a.pain[id] ?? 0;

const ONSET = ['Today', '1 to 3 days ago', '4 to 7 days ago', '1 to 4 weeks ago', 'Longer than a month'];
const PATTERN = ['Constant', 'Comes and goes'];

export const FOLLOW_UPS: FollowUpGroup[] = [
  {
    id: 'belly-high',
    title: 'About your belly pain',
    why: 'You rated your belly pain 8 or higher.',
    applies: (a) => pain(a, 'belly') >= 8,
    questions: [
      { id: 'ab_fever', text: 'Have you had a fever with it?', type: 'yesno', short: 'Fever with belly pain' },
      { id: 'ab_nausea', text: 'Any nausea or vomiting?', type: 'yesno', short: 'Nausea or vomiting' },
      { id: 'ab_appetite', text: 'Have you lost your appetite?', type: 'yesno', short: 'Loss of appetite' },
      { id: 'ab_move', text: 'Has the pain moved to the lower right side of your belly?', type: 'yesno', short: 'Pain moved to lower right' },
      { id: 'ab_onset', text: 'When did it start?', type: 'choice', options: ONSET, short: 'Started' },
      { id: 'ab_pattern', text: 'Is it constant, or does it come and go?', type: 'choice', options: PATTERN, short: 'Pattern' },
    ],
  },
  {
    id: 'belly-mid',
    title: 'About your belly pain',
    why: 'You rated your belly pain between 4 and 7.',
    applies: (a) => pain(a, 'belly') >= 4 && pain(a, 'belly') < 8,
    questions: [
      { id: 'ab_where', text: 'Where is it worst?', type: 'choice', options: ['Upper middle', 'Lower middle', 'Right side', 'Left side', 'All over'], short: 'Worst' },
      { id: 'ab_food', text: 'Is it connected to eating?', type: 'choice', options: ['Worse after eating', 'Better after eating', 'No connection'], short: 'Eating' },
      { id: 'ab_onset', text: 'When did it start?', type: 'choice', options: ONSET, short: 'Started' },
    ],
  },
  {
    id: 'chest',
    title: 'About your chest',
    why: 'You mentioned chest pain or pressure.',
    applies: (a) => pain(a, 'chest') >= 4 || yes(a, 'chestPain'),
    questions: [
      { id: 'ch_now', text: 'Do you have the chest pain right now?', type: 'yesno', short: 'Chest pain right now' },
      { id: 'ch_spread', text: 'Does it spread to your arm, jaw, neck or back?', type: 'yesno', short: 'Spreads to arm, jaw, neck or back' },
      { id: 'ch_sweat', text: 'Do you get sweaty, sick to your stomach or faint with it?', type: 'yesno', short: 'Sweating, nausea or faintness with it' },
      { id: 'ch_exert', text: 'Does it come on with activity, like climbing stairs?', type: 'yesno', short: 'Comes on with activity' },
      { id: 'ch_onset', text: 'When did it start?', type: 'choice', options: ONSET, short: 'Started' },
    ],
  },
  {
    id: 'head-high',
    title: 'About your headaches',
    why: 'You rated your head pain 7 or higher.',
    applies: (a) => pain(a, 'head') >= 7,
    questions: [
      { id: 'hd_sudden', text: 'Did a headache start suddenly and feel like the worst of your life?', type: 'yesno', short: 'Sudden, worst-ever headache' },
      { id: 'hd_weak', text: 'Any weakness, numbness, or trouble speaking with it?', type: 'yesno', short: 'Weakness, numbness or trouble speaking' },
      { id: 'hd_vision', text: 'Any changes in your vision?', type: 'yesno', short: 'Vision changes' },
      { id: 'hd_neck', text: 'A stiff neck or fever with it?', type: 'yesno', short: 'Stiff neck or fever' },
      { id: 'hd_days', text: 'How many days a month do you get headaches?', type: 'choice', options: ['1 to 3', '4 to 7', '8 to 14', '15 or more'], short: 'Headache days a month' },
    ],
  },
  {
    id: 'head-mid',
    title: 'About your headaches',
    why: 'You mentioned headaches.',
    applies: (a) => pain(a, 'head') < 7 && (pain(a, 'head') >= 4 || yes(a, 'headache')),
    questions: [
      { id: 'hd_days', text: 'How many days a month do you get headaches?', type: 'choice', options: ['1 to 3', '4 to 7', '8 to 14', '15 or more'], short: 'Headache days a month' },
      { id: 'hd_helps', text: 'Does medicine help when you take it?', type: 'choice', options: ['Yes, mostly', 'A little', 'Not really', 'I do not take any'], short: 'Medicine helps' },
    ],
  },
  {
    id: 'breathing',
    title: 'About your breathing',
    why: 'You mentioned shortness of breath.',
    applies: (a) => yes(a, 'breath'),
    questions: [
      { id: 'br_when', text: 'When do you get short of breath?', type: 'choice', options: ['Only with hard activity', 'Walking or climbing stairs', 'Getting dressed or showering', 'Even at rest'], short: 'Short of breath' },
      { id: 'br_wheeze', text: 'Any wheezing or whistling when you breathe?', type: 'yesno', short: 'Wheezing' },
      { id: 'br_pillows', text: 'Do you need extra pillows to breathe at night?', type: 'yesno', short: 'Needs extra pillows at night' },
      { id: 'br_onset', text: 'When did it start?', type: 'choice', options: ONSET, short: 'Started' },
    ],
  },
  {
    id: 'back',
    title: 'About your back',
    why: 'You rated your back pain 7 or higher.',
    applies: (a) => pain(a, 'back') >= 7,
    questions: [
      { id: 'bk_leg', text: 'Does the pain go down one of your legs?', type: 'yesno', short: 'Pain goes down a leg' },
      { id: 'bk_numb', text: 'Any numbness in the groin or inner thighs?', type: 'yesno', short: 'Numbness in groin or inner thighs' },
      { id: 'bk_bladder', text: 'Any new trouble controlling your bladder or bowels?', type: 'yesno', short: 'New bladder or bowel control trouble' },
      { id: 'bk_onset', text: 'When did it start?', type: 'choice', options: ONSET, short: 'Started' },
    ],
  },
  {
    id: 'joints',
    title: 'About your joints and muscles',
    why: 'You rated joint or muscle pain 5 or higher.',
    applies: (a) => pain(a, 'joints') >= 5,
    questions: [
      { id: 'jt_which', text: 'Which ones hurt? Choose all that apply.', type: 'multi', options: ['Knees', 'Hips', 'Hands or wrists', 'Shoulders', 'Feet or ankles', 'Neck'], short: 'Where' },
      { id: 'jt_swelling', text: 'Any swelling, redness or warmth in a joint?', type: 'yesno', short: 'Swelling, redness or warmth' },
      { id: 'jt_morning', text: 'Are you stiff for more than 30 minutes in the morning?', type: 'yesno', short: 'Morning stiffness over 30 minutes' },
    ],
  },
  {
    id: 'fever',
    title: 'About your fever',
    why: 'You mentioned a fever or chills.',
    applies: (a) => yes(a, 'fever'),
    questions: [
      { id: 'fv_high', text: 'What is the highest temperature you measured?', type: 'choice', options: ['I did not measure it', 'Under 100.4°F', '100.4 to 101.9°F', '102 to 103°F', 'Over 103°F'], short: 'Highest temperature' },
      { id: 'fv_days', text: 'For how many days?', type: 'choice', options: ['1 day', '2 to 3 days', '4 to 7 days', 'More than a week'], short: 'Fever for' },
    ],
  },
  {
    id: 'cough',
    title: 'About your cough',
    why: 'You mentioned a cough.',
    applies: (a) => yes(a, 'cough'),
    questions: [
      { id: 'cg_long', text: 'How long have you had it?', type: 'choice', options: ['Less than a week', '1 to 3 weeks', 'More than 3 weeks'], short: 'Cough for' },
      { id: 'cg_mucus', text: 'Are you coughing anything up?', type: 'choice', options: ['Nothing', 'Clear or white', 'Yellow or green', 'Blood or pink'], short: 'Coughing up' },
    ],
  },
  {
    id: 'dizzy',
    title: 'About the dizziness',
    why: 'You mentioned dizziness or feeling faint.',
    applies: (a) => yes(a, 'dizzy'),
    questions: [
      { id: 'dz_faint', text: 'Have you fainted or passed out?', type: 'yesno', short: 'Fainted' },
      { id: 'dz_stand', text: 'Is it worse when you stand up?', type: 'yesno', short: 'Worse on standing' },
    ],
  },
  {
    id: 'mood',
    title: 'About how you have been feeling',
    why: 'You mentioned feeling down, worried or anxious.',
    applies: (a) => yes(a, 'mood'),
    questions: [
      { id: 'md_interest', text: 'In the last two weeks, have you had little interest or pleasure in doing things?', type: 'yesno', short: 'Little interest or pleasure' },
      { id: 'md_worry', text: 'Have you had trouble stopping or controlling worry?', type: 'yesno', short: 'Hard to control worry' },
      { id: 'md_safe', text: 'Have you had any thoughts of hurting yourself?', type: 'yesno', short: 'Thoughts of self-harm' },
    ],
  },
];

export function activeFollowUps(a: VisitPrepAnswers): FollowUpGroup[] {
  return FOLLOW_UPS.filter((g) => g.applies(a));
}

export type Alert = { level: 'emergency' | 'crisis' | 'urgent'; text: string };

/** Answers that should not wait for the visit. Shown to the patient as they answer. */
export function alertsFor(a: VisitPrepAnswers): Alert[] {
  const f = a.followUps;
  const y = (id: string) => f[id] === 'yes';
  const out: Alert[] = [];
  if (y('ch_now') || (y('ch_spread') && y('ch_sweat'))) out.push({ level: 'emergency', text: 'Chest pain happening now, or spreading with sweating or faintness, can be a heart attack. Call 911 now. Do not wait for your visit.' });
  if (y('hd_sudden') || y('hd_weak')) out.push({ level: 'emergency', text: 'A sudden, severe headache or new weakness, numbness or trouble speaking needs emergency care. Call 911 now.' });
  if (f.br_when === 'Even at rest') out.push({ level: 'emergency', text: 'Being short of breath at rest needs care right away. Call 911 if it is severe, or call your care team now.' });
  if (y('bk_numb') || y('bk_bladder')) out.push({ level: 'emergency', text: 'Back pain with numbness in the groin or new bladder or bowel trouble needs emergency care today.' });
  if (y('dz_faint')) out.push({ level: 'urgent', text: 'Fainting should be checked soon. Please call your care team today.' });
  if (y('md_safe')) out.push({ level: 'crisis', text: 'Thank you for telling us. If you might act on these thoughts, call 911. You can call or text 988 any time to talk to someone now.' });
  if ((a.pain.belly ?? 0) >= 8 && (y('ab_fever') || y('ab_move'))) out.push({ level: 'urgent', text: 'Severe belly pain with fever, or pain that moved to the lower right side, should be seen today. Please call your care team now rather than waiting for your visit.' });
  if (f.fv_high === 'Over 103°F') out.push({ level: 'urgent', text: 'A fever over 103°F should be checked today. Please call your care team.' });
  if (f.cg_mucus === 'Blood or pink') out.push({ level: 'urgent', text: 'Coughing up blood should be checked today. Please call your care team.' });
  return out;
}

export function emptyAnswers(meds: Medication[]): VisitPrepAnswers {
  return {
    symptoms: Object.fromEntries(SYMPTOMS.map((s) => [s.id, 'no'])) as Record<string, YesNo>,
    pain: Object.fromEntries(PAIN_AREAS.map((p) => [p.id, 0])),
    followUps: {},
    medications: meds.filter((m) => m.status !== 'Stopped').map((m) => ({ medicationId: m.id, taking: 'Yes' as const })),
    newMedications: '',
    sideEffects: '',
    hesitantTopics: [],
    hesitantNote: '',
    ownWords: '',
  };
}

/** Turn answers into the summary the doctor reads. */
export function buildSummary(a: VisitPrepAnswers, meds: Medication[]): PrepSummary {
  const groups = activeFollowUps(a);
  const attention: string[] = alertsFor(a).map((x) => x.text.split('.')[0]);
  for (const area of PAIN_AREAS) if ((a.pain[area.id] ?? 0) >= 7) attention.push(`${area.label} pain ${a.pain[area.id]} out of 10`);

  const details: string[] = [];
  for (const g of groups) {
    const parts: string[] = [];
    for (const q of g.questions) {
      const v = a.followUps[q.id];
      if (v === undefined || (Array.isArray(v) && !v.length)) continue;
      if (q.type === 'yesno') parts.push(`${q.short}: ${v}`);
      else parts.push(`${q.short}: ${Array.isArray(v) ? v.join(', ') : String(v).toLowerCase()}`);
    }
    if (parts.length) details.push(`${g.title.replace('About ', '').replace(/^your /, '').replace(/^./, (c) => c.toUpperCase())}. ${parts.join('; ')}.`);
  }

  const medLines: string[] = [];
  const notTaking = a.medications.filter((m) => m.taking !== 'Yes');
  for (const m of notTaking) {
    const med = meds.find((x) => x.id === m.medicationId);
    if (med) medLines.push(`${med.name}: ${m.taking === 'Stopped' ? 'stopped taking' : 'taking sometimes'}${m.note ? ` (${m.note})` : ''}`);
  }
  if (a.medications.length && !notTaking.length) medLines.push('Taking all listed medicines as prescribed');
  else if (a.medications.length > notTaking.length) medLines.push('Taking the rest as prescribed');
  if (a.newMedications.trim()) medLines.push(`New or over-the-counter: ${a.newMedications.trim()}`);
  if (a.sideEffects.trim()) medLines.push(`Side effects: ${a.sideEffects.trim()}`);

  const topics = [...a.hesitantTopics.filter((t) => t !== 'Something else')];
  if (a.hesitantNote.trim()) topics.push(a.hesitantNote.trim());

  return {
    overall: a.overall,
    attention: [...new Set(attention)],
    symptoms: SYMPTOMS.filter((s) => a.symptoms[s.id] === 'yes').map((s) => s.label),
    pain: PAIN_AREAS.filter((p) => (a.pain[p.id] ?? 0) > 0).map((p) => ({ area: p.label, score: a.pain[p.id] })),
    details,
    medications: medLines,
    topics,
    ownWords: a.ownWords.trim(),
  };
}
