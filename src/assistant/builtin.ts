// Built-in Care Assistant replies. Used when no live model is configured, or
// when the live service is unavailable. Plain-language, general information
// only: never a diagnosis, never "you are fine".

export interface AssistantContext {
  firstName: string;
  hospital: string;
  hospitalPhone?: string;
  nextVisit?: { who: string; when: string; prepHref: string };
}

export interface DescribeFlow {
  step: number; // index of the question just asked
  answers: string[];
}

export interface Reply {
  text: string;
  flow?: DescribeFlow;
  action?: { label: string; href: string };
}

function careTeamContact(ctx: AssistantContext): string {
  return ctx.hospitalPhone ? `${ctx.hospital} at ${ctx.hospitalPhone}` : 'your care team';
}

const DESCRIBE_QUESTIONS = [
  'Let’s put it into words together. What are you feeling, and where in your body?',
  'When did it start? And is it there all the time, or does it come and go?',
  'On a scale of 1 to 10, where 10 is the worst you can imagine, how strong is it right now?',
  'Does anything make it better or worse? For example moving, eating, resting, or a medicine.',
  'Is anything else going on with it, like a fever, nausea, dizziness, or trouble sleeping? You can say “nothing else”.',
];

export function startDescribe(): Reply {
  return { text: DESCRIBE_QUESTIONS[0], flow: { step: 0, answers: [] } };
}

export function continueDescribe(flow: DescribeFlow, answer: string, ctx: AssistantContext): Reply {
  const answers = [...flow.answers, answer.trim()];
  const next = flow.step + 1;
  if (next < DESCRIBE_QUESTIONS.length) return { text: DESCRIBE_QUESTIONS[next], flow: { step: next, answers } };

  const [what, when, score, factors, other] = answers;
  const note = [
    `What I feel: ${what}`,
    `Started: ${when}`,
    `How strong right now: ${score.replace(/\/\s*10|out of 10/i, '').trim()} out of 10`,
    `Better or worse with: ${factors}`,
    `Anything else: ${other}`,
  ].join('\n');
  const where = ctx.nextVisit
    ? `You can paste this into My Visit Prep before your visit with ${ctx.nextVisit.who} ${ctx.nextVisit.when}, or send it to your care team now.`
    : 'You can send this to your care team in Messages, or bring it to your next visit.';
  return {
    text: `Here is a clear way to describe it to your care team:\n\n${note}\n\n${where} If it is getting worse, call ${careTeamContact(ctx)} today.`,
    action: { label: 'Send this to my care team', href: `/app/messages?compose=${encodeURIComponent(note)}` },
  };
}

interface Topic {
  match: RegExp;
  reply: (ctx: AssistantContext) => Reply;
}

const TOPICS: Topic[] = [
  {
    match: /\b(are you|is this) (a )?(real|human|person|robot|bot|doctor|nurse)\b|\bwho (are|am) (you|i talking)/i,
    reply: () => ({ text: 'I am CareLink’s automated Care Assistant. I am not a person and not a clinician. I can share general health information and help you put how you feel into words. For anything about your own care, your doctor and nurses are the right people, and you can reach them in Messages.' }),
  },
  {
    match: /\b(am i (ok|okay|fine|alright|sick)|is (this|it) (serious|bad|normal|dangerous|nothing)|what do i have|do i have|what('?s| is) wrong with me|diagnos\w*)\b/i,
    reply: (c) => ({ text: `I can’t tell what is causing this or whether it is serious. Only your care team can, after they talk with you and examine you. If it is new, getting worse or worrying you, please call ${careTeamContact(c)} today. If you would like, I can help you describe it first, so the call goes quickly.`, action: { label: 'Help me describe it', href: '#describe' } }),
  },
  {
    match: /\b(incision|stitches|wound|cut|scar|surgery|after (my )?operation|healing)\b/i,
    reply: () => ({ text: 'Most small surgical cuts heal best when they are kept clean and dry. Showering is usually fine after the first day or two unless your discharge papers say otherwise; pat the area dry and let it air out. A thin pink edge is common while healing. Redness that spreads, warmth, pus, opening of the cut, or a fever of 101°F or more should be checked the same day. Your recovery plan in CareLink has the steps your surgeon gave you.' }),
  },
  {
    match: /\b(blood pressure|hypertension|bp)\b/i,
    reply: () => ({ text: 'Blood pressure is the force of blood against the walls of your arteries. The top number is when your heart beats, the bottom is when it rests. Many people aim for under 130 over 80, but your doctor sets your own goal. For a home reading, sit quietly for 5 minutes with your feet flat and your arm resting at heart level, and write it down. Your doctor can tell you what your numbers mean for you.' }),
  },
  {
    match: /\b(fever|temperature|chills)\b/i,
    reply: (c) => ({ text: `A fever is a body temperature of 100.4°F (38°C) or higher. Rest, fluids and light clothing help you stay comfortable. Contact ${careTeamContact(c)} if a fever lasts more than 2 days, reaches 103°F, comes after surgery, or comes with a stiff neck, confusion, a rash or trouble breathing. For those last ones, call 911.` }),
  },
  {
    match: /\b(constipat\w*|bowel movement|poop|stool)\b/i,
    reply: () => ({ text: 'Constipation is common after surgery and with some pain medicines. Water, walking and fiber (fruit, vegetables, whole grains) usually help. Your discharge papers may list a stool softener. If you have not had a bowel movement in 3 days, or you have belly swelling, vomiting or blood in your stool, contact your care team.' }),
  },
  {
    match: /\b(side effect|reaction to|medicine|medication|pill|dose|dosage|ibuprofen|acetaminophen|tylenol|advil)\b/i,
    reply: () => ({ text: 'Questions about a medicine, its side effects, or whether to change how you take it are best answered by your doctor or pharmacist, because it depends on your other medicines and health. Please do not stop or change a prescription on your own. You can send your question in Messages, or call your pharmacy. If you have swelling of the lips or throat, hives all over, or trouble breathing after a medicine, call 911.' }),
  },
  {
    match: /\b(sleep|insomnia|tired|fatigue|exhausted)\b/i,
    reply: () => ({ text: 'Tiredness can come from many things, like recovering from illness, poor sleep, stress or some medicines. Steady habits help many people: the same wake-up time each day, daylight in the morning, less screen time before bed, and caffeine only before noon. If it has lasted more than two weeks or is getting in the way of daily life, bring it up with your doctor. My Visit Prep has a place for it.' }),
  },
  {
    match: /\b(stress\w*|anxi\w*|worried|panic|depress\w*|sad|lonely|mood)\b/i,
    reply: () => ({ text: 'Thank you for sharing that. Stress, worry and low mood are common and treatable, and your doctor wants to hear about them as much as anything physical. Many people find it hard to bring up, so My Visit Prep has a private place to mention it before your visit. If you ever have thoughts of hurting yourself, call or text 988 any time.' }),
  },
  {
    match: /\b(diabet\w*|blood sugar|glucose|a1c|insulin)\b/i,
    reply: () => ({ text: 'Diabetes means the body has trouble keeping blood sugar in a healthy range. Day to day, people manage it with food choices, activity, medicines and checking their sugar. Your own targets come from your care team. Very high readings with thirst and confusion, or a low reading that does not come up with juice or glucose tablets, need care right away.' }),
  },
  {
    match: /\b(cough|cold|flu|sore throat|runny nose|congest\w*)\b/i,
    reply: (c) => ({ text: `Most colds get better on their own in 7 to 10 days. Rest, fluids, honey for a cough (not for babies under 1) and a humidifier can help. Contact ${careTeamContact(c)} if you have a fever over 3 days, a cough lasting more than 3 weeks, or you feel worse after starting to get better. Trouble breathing or chest pain needs 911.` }),
  },
  {
    match: /\b(exercise|walk\w*|activity|lift\w*|work out)\b/i,
    reply: () => ({ text: 'Gentle walking is one of the best things for most recoveries and for long-term health. Start with a few minutes and build up. After surgery, follow the lifting limits in your recovery plan, and stop if something pulls or hurts more. Your doctor can tell you when you are ready for more.' }),
  },
  {
    match: /\b(salt|sodium|diet|eat\w*|food|nutrition)\b/i,
    reply: () => ({ text: 'For most adults, less salt, more vegetables and fruit, and whole grains help blood pressure and heart health. Most salt comes from packaged and restaurant food rather than the salt shaker. A dietitian can make a plan that fits what you like to eat; your doctor can refer you.' }),
  },
  {
    match: /\b(visit prep|prepare|before (my|the) visit|appointment|book|schedule|reschedul\w*)\b/i,
    reply: (c) => ({
      text: c.nextVisit
        ? `Your next visit is with ${c.nextVisit.who} ${c.nextVisit.when}. My Visit Prep asks a few tap-to-answer questions about how you have been, then sends a clear summary to your doctor before you arrive. It takes about 5 minutes.`
        : 'You can book a visit under Appointments. A few days before it, My Visit Prep will ask how you have been, so your doctor can read it ahead of time.',
      action: c.nextVisit ? { label: 'Open My Visit Prep', href: c.nextVisit.prepHref } : { label: 'Go to Appointments', href: '/app/appointments' },
    }),
  },
  {
    match: /\b(pain|hurts?|ache|aching|sore|dizz\w*|nause\w*|vomit\w*|rash|itch\w*|swell\w*|numb\w*|tingl\w*|burning)\b/i,
    reply: () => ({ text: 'I’m sorry you are dealing with that. I can’t say what is causing it, but I can help you describe it clearly for your care team. That makes the conversation faster and helps them decide how soon to see you.', action: { label: 'Help me describe it', href: '#describe' } }),
  },
];

export function builtinReply(text: string, ctx: AssistantContext): Reply {
  if (/^\s*(hi|hello|hey|good (morning|afternoon|evening))\b/i.test(text) && text.length < 40) {
    return { text: `Hello ${ctx.firstName}. I can share general health information, help you describe how you are feeling, or point you to the right place in CareLink. What is on your mind?` };
  }
  if (/\b(thank|thanks)\b/i.test(text) && text.length < 60) {
    return { text: 'You are welcome. Take care, and reach out to your care team if anything changes.' };
  }
  for (const t of TOPICS) if (t.match.test(text)) return t.reply(ctx);
  return {
    text: `I may not have a good answer for that one. I can share general health information, help you describe a symptom, or point you to your care team. For questions about your own care, you can write to them in Messages or call ${careTeamContact(ctx)}.`,
  };
}
