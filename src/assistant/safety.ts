// Checks a patient's message for signs that something may be an emergency.
// This runs in the browser before any reply is written, live or built-in, so
// the emergency guidance never depends on a network call or a model.

export type Urgency = 'emergency' | 'crisis' | 'urgent' | null;

export interface SafetyResult {
  level: Urgency;
  reason?: string;
}

const EMERGENCY: [RegExp, string][] = [
  [/\b(chest|heart)\b.{0,25}\b(pain|pressure|tight|tightness|squeez\w*|crush\w*|hurts?|heavy)\b|\b(pain|pressure|tightness|squeezing)\b.{0,25}\bchest\b/i, 'chest pain or pressure'],
  [/\b(can'?t|cannot|can not|hard to|trouble|struggling to|unable to)\s+(catch my\s+)?breath(e|ing)?\b|\bgasping\b|\bchoking\b|\b(lips|face)\b.{0,12}\b(blue|gr[ae]y)\b/i, 'trouble breathing'],
  [/\b(face|smile)\b.{0,15}\bdroop\w*|\bslurr\w*\b|\bstroke\b|\bsudden\w*\b.{0,30}\b(numb\w*|weak\w*|confus\w*|vision|can'?t (speak|talk|see|walk))|\b(one side|left side|right side)\b.{0,25}\b(numb|weak)\w*/i, 'signs of a stroke'],
  [/\b(passed out|pass out|fainted|fainting|unconscious|unresponsive|seizure|convuls\w*)\b/i, 'fainting or a seizure'],
  [/\b(throat|tongue|lips?)\b.{0,20}\b(swell\w*|closing|tight)\b|\banaphyla\w*/i, 'a severe allergic reaction'],
  [/\b(bleeding|blood)\b.{0,25}\b(won'?t stop|will not stop|heavy|a lot|soak\w*|everywhere)\b|\b(vomit\w*|throwing up|coughing up)\s+blood\b/i, 'heavy bleeding'],
  [/\b(worst headache|thunderclap)\b|\bstiff neck\b.{0,40}\bfever\b|\bfever\b.{0,40}\bstiff neck\b/i, 'a sudden, severe headache'],
  [/\b(overdos\w*|took too many|poison\w*)\b/i, 'a possible overdose or poisoning'],
];

const CRISIS = /\b(suicid\w*|kill (myself|me)|end (my life|it all)|self[- ]?harm|hurt(ing)? myself|cut(ting)? myself|don'?t want to (live|be alive|be here)|want to die|better off dead)\b/i;

const URGENT: [RegExp, string][] = [
  [/\b(10[3-9](\.\d)?|39\.[5-9]|4[0-2](\.\d)?)\s*(°|degrees|f\b|c\b)/i, 'a high fever'],
  [/\b(severe|worst|unbearable|excruciating|really bad)\b.{0,25}\b(belly|stomach|abdomen|abdominal|pain)\b/i, 'severe pain'],
  [/\b(pus|oozing|red streaks?|spreading redness)\b/i, 'signs of infection at a wound'],
  [/\b(calf|leg)\b.{0,25}\b(swollen|swelling|warm|red)\b/i, 'a swollen, painful leg'],
  [/\b(can'?t keep (anything|fluids|water) down|vomiting all day|haven'?t peed)\b/i, 'not keeping fluids down'],
  [/\bblack\b.{0,12}\b(stool|poop)\b|\bblood in (my )?(stool|poop|urine|pee)\b/i, 'blood in stool or urine'],
];

export function checkSafety(text: string): SafetyResult {
  if (CRISIS.test(text)) return { level: 'crisis', reason: 'thoughts of suicide or self-harm' };
  for (const [re, reason] of EMERGENCY) if (re.test(text)) return { level: 'emergency', reason };
  for (const [re, reason] of URGENT) if (re.test(text)) return { level: 'urgent', reason };
  return { level: null };
}

export function safetyReply(result: SafetyResult, hospitalPhone?: string): string {
  switch (result.level) {
    case 'crisis':
      return 'I am really glad you told me. You deserve support right now. Please call or text 988, the Suicide and Crisis Lifeline, any time, day or night. If you might act on these thoughts or are in danger, call 911. If you can, stay with someone you trust until you get help.';
    case 'emergency':
      return `What you describe (${result.reason}) can be an emergency. Please call 911 now, or have someone take you to the nearest emergency department. Do not drive yourself. If you are not sure, it is always okay to call.`;
    case 'urgent':
      return `${cap(result.reason ?? 'This')} should be checked today. Please call your care team${hospitalPhone ? ` at ${hospitalPhone}` : ''} now. If you cannot reach them, go to urgent care. If it gets worse quickly, or you have trouble breathing or chest pain, call 911.`;
    default:
      return '';
  }
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
