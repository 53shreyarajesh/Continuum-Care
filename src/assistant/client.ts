import { config } from '../config';
import { builtinReply, continueDescribe, type AssistantContext, type DescribeFlow, type Reply } from './builtin';
import { checkSafety, safetyReply, type Urgency } from './safety';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  urgency?: Urgency;
  flow?: DescribeFlow;
  action?: Reply['action'];
}

let live: boolean | null = null; // null until the first try

async function askLive(history: ChatMessage[], ctx: AssistantContext): Promise<string | null> {
  if (!config.assistantEndpoint || live === false) return null;
  try {
    const res = await fetch(config.assistantEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hospital: ctx.hospitalPhone ? ctx.hospital : undefined,
        patientFirstName: ctx.firstName,
        messages: history.filter((m) => !m.urgency).map(({ role, content }) => ({ role, content })),
      }),
    });
    if (res.status === 503 || res.status === 404) {
      live = false; // not configured: stop trying for this session
      return null;
    }
    if (!res.ok) return null;
    const data = (await res.json()) as { reply?: string };
    live = true;
    return data.reply?.trim() || null;
  } catch {
    return null;
  }
}

/** Answer the latest user message. Safety first, then live, then built-in. */
export async function answer(history: ChatMessage[], ctx: AssistantContext): Promise<Omit<ChatMessage, 'id'>> {
  const last = history[history.length - 1];
  const safety = checkSafety(last.content);
  if (safety.level === 'emergency' || safety.level === 'crisis') {
    return { role: 'assistant', content: safetyReply(safety, ctx.hospitalPhone), urgency: safety.level };
  }

  const previous = [...history].reverse().find((m) => m.role === 'assistant');
  if (previous?.flow) {
    const r = continueDescribe(previous.flow, last.content, ctx);
    const urgent = safety.level === 'urgent' ? `${safetyReply(safety, ctx.hospitalPhone)}\n\n` : '';
    return { role: 'assistant', content: urgent + r.text, flow: r.flow, action: r.action, urgency: safety.level };
  }

  if (safety.level === 'urgent') {
    return { role: 'assistant', content: safetyReply(safety, ctx.hospitalPhone), urgency: 'urgent', action: { label: 'Help me describe it', href: '#describe' } };
  }

  const liveText = await askLive(history, ctx);
  if (liveText) return { role: 'assistant', content: liveText };

  await new Promise((r) => setTimeout(r, 500 + Math.random() * 400));
  const r = builtinReply(last.content, ctx);
  return { role: 'assistant', content: r.text, flow: r.flow, action: r.action };
}
