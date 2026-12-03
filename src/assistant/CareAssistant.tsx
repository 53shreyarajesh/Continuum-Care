import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Icon } from '../components/Icon';
import { startDescribe, type AssistantContext } from './builtin';
import { answer, type ChatMessage } from './client';

const STARTERS = ['Help me describe a symptom', 'How should my incision look as it heals?', 'What helps with constipation after surgery?', 'How do I get ready for my visit?'];

let nextId = 1;
const id = () => `m${nextId++}`;

export function CareAssistant({ context }: { context: AssistantContext }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, thinking]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || thinking) return;
    setDraft('');
    if (/^help me describe/i.test(content)) {
      const r = startDescribe();
      setMessages((m) => [...m, { id: id(), role: 'user', content }, { id: id(), role: 'assistant', content: r.text, flow: r.flow }]);
      return;
    }
    const history: ChatMessage[] = [...messages, { id: id(), role: 'user', content }];
    setMessages(history);
    setThinking(true);
    try {
      const reply = await answer(history, context);
      setMessages((m) => [...m, { id: id(), ...reply }]);
    } finally {
      setThinking(false);
    }
  }

  function runAction(href: string) {
    if (href === '#describe') {
      const r = startDescribe();
      setMessages((m) => [...m, { id: id(), role: 'assistant', content: r.text, flow: r.flow }]);
      inputRef.current?.focus();
      return;
    }
    navigate(href);
    setOpen(false);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void send(draft);
  }

  const phone = context.hospitalPhone?.replace(/[^\d+]/g, '');

  return (
    <>
      <button ref={launcherRef} type="button" className="assistant-launcher" aria-expanded={open} aria-controls="care-assistant" onClick={() => (open ? close() : setOpen(true))}>
        <Icon name={open ? 'close' : 'assistant'} />
        <span className="assistant-launcher-label">Care Assistant</span>
      </button>

      <section id="care-assistant" className="assistant" role="dialog" aria-modal="false" aria-labelledby="assistant-title" hidden={!open}>
        <header className="assistant-head">
          <div>
            <h2 id="assistant-title">Care Assistant</h2>
            <p className="meta">Automated help, not a person</p>
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close Care Assistant">
            <Icon name="close" />
          </button>
        </header>

        <div className="assistant-body" ref={listRef} aria-live="polite">
          <p className="assistant-note">
            <Icon name="info" size={20} />
            <span>
              I share general health information and help you describe how you feel. I can’t diagnose, and I don’t replace your doctor. In an
              emergency, call 911.
            </span>
          </p>

          {messages.length === 0 && (
            <div className="assistant-hello">
              <p>Hello {context.firstName}. What would you like to ask?</p>
              <div className="assistant-starters">
                {STARTERS.map((s) => (
                  <button key={s} type="button" className="starter" onClick={() => void send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <ol className="chat">
            {messages.map((m) => (
              <li key={m.id} className={`bubble bubble-${m.role} ${m.urgency ? `bubble-${m.urgency}` : ''}`}>
                {m.role === 'assistant' && m.urgency && m.urgency !== null && (
                  <p className="bubble-flag">
                    <Icon name="alert" size={18} />
                    {m.urgency === 'urgent' ? 'Call your care team today' : 'Get help now'}
                  </p>
                )}
                <p className="bubble-text">{m.content}</p>
                {m.urgency === 'emergency' && (
                  <a className="btn btn-sm bubble-call" href="tel:911">
                    <Icon name="phone" />
                    Call 911
                  </a>
                )}
                {m.urgency === 'crisis' && (
                  <a className="btn btn-sm bubble-call" href="tel:988">
                    <Icon name="phone" />
                    Call or text 988
                  </a>
                )}
                {m.urgency === 'urgent' && phone && (
                  <a className="btn btn-sm bubble-call" href={`tel:${phone}`}>
                    <Icon name="phone" />
                    Call {context.hospitalPhone}
                  </a>
                )}
                {m.action && (
                  <button type="button" className="text-btn bubble-action" onClick={() => runAction(m.action!.href)}>
                    {m.action.label}
                    <Icon name="arrowRight" />
                  </button>
                )}
              </li>
            ))}
            {thinking && (
              <li className="bubble bubble-assistant bubble-typing">
                <span className="typing" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="visually-hidden">The Care Assistant is writing a reply</span>
              </li>
            )}
          </ol>
        </div>

        <form className="assistant-form" onSubmit={submit}>
          <label htmlFor="assistant-input" className="visually-hidden">
            Your question
          </label>
          <textarea
            id="assistant-input"
            ref={inputRef}
            className="textarea"
            rows={1}
            placeholder="Ask a question"
            value={draft}
            maxLength={2000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void send(draft);
              }
            }}
          />
          <button type="submit" className="send-btn" disabled={!draft.trim() || thinking} aria-label="Send">
            <Icon name="send" />
          </button>
        </form>
      </section>
    </>
  );
}
