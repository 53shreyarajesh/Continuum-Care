import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { Icon } from '../components/Icon';
import { Empty, ErrorState, Field, Loading, initials, useToast } from '../components/ui';
import { formatDate, formatTime, stamp } from '../lib/dates';
import { useAsync } from '../lib/useAsync';
import { provider, type MessageThread } from '../providers';
import { PageHead } from './AppShell';

interface InboxProps {
  role: 'patient' | 'provider';
  userId: string;
  basePath: string;
  /** People this user can start a conversation with. */
  recipients: { id: string; name: string; note?: string }[];
  /** The other party's name for a thread. */
  nameFor: (t: MessageThread) => string;
  lede: string;
  /** Called after anything that changes unread counts. */
  onChange?: () => void;
}

export function Inbox({ role, userId, basePath, recipients, nameFor, lede, onChange }: InboxProps) {
  const { threadId } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const filter = role === 'patient' ? { patientId: userId } : { clinicianId: userId };
  const threads = useAsync(() => provider.listThreads(filter), [userId]);
  const composing = threadId === 'new' || params.has('compose');
  const current = threads.data?.find((t) => t.id === threadId);
  const unreadFor = (t: MessageThread) => t.messages.some((m) => (role === 'patient' ? !m.readByPatient : !m.readByClinician));
  const mine = (from: string) => (role === 'patient' ? from === 'patient' : from !== 'patient');

  useEffect(() => {
    if (current && unreadFor(current)) {
      void provider.markThreadRead(current.id, role === 'patient' ? 'patient' : 'clinician').then(() => {
        threads.setData((list = []) =>
          list.map((t) =>
            t.id === current.id ? { ...t, messages: t.messages.map((m) => ({ ...m, ...(role === 'patient' ? { readByPatient: true } : { readByClinician: true }) })) } : t,
          ),
        );
        onChange?.();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  const showDetail = !!threadId || composing;

  return (
    <>
      <PageHead
        title="Messages"
        lede={lede}
        actions={
          <Link className="btn" to={`${basePath}/new`}>
            <Icon name="edit" />
            New message
          </Link>
        }
      />
      <div className={`inbox ${showDetail ? 'has-detail' : ''}`}>
        <section className="inbox-list" aria-label="Conversations">
          {threads.error ? (
            <ErrorState error={threads.error} retry={threads.reload} what="your messages" />
          ) : threads.loading && !threads.data ? (
            <Loading lines={6} />
          ) : threads.data!.length === 0 ? (
            <Empty icon="message" title="No messages yet.">
              <p>Write to your care team about anything that can wait a day or two.</p>
            </Empty>
          ) : (
            <ul>
              {threads.data!.map((t) => {
                const last = t.messages[t.messages.length - 1];
                const unread = unreadFor(t);
                return (
                  <li key={t.id}>
                    <Link to={`${basePath}/${t.id}`} className={`thread-row ${t.id === threadId ? 'is-open' : ''} ${unread ? 'is-unread' : ''}`} aria-current={t.id === threadId ? 'page' : undefined}>
                      <span className="avatar avatar-sm" aria-hidden="true">
                        {initials(nameFor(t))}
                      </span>
                      <span className="thread-text">
                        <span className="thread-top">
                          <strong>{nameFor(t)}</strong>
                          <span className="meta">{stamp(last.sentAt)}</span>
                        </span>
                        <span className="thread-subject">
                          {unread && <span className="unread-dot" aria-label="Unread" />}
                          {t.subject}
                        </span>
                        <span className="thread-snippet">{last.body}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="inbox-detail" aria-label={composing ? 'New message' : 'Conversation'}>
          {composing ? (
            <Compose
              recipients={recipients}
              initialTo={params.get('to') ?? undefined}
              initialBody={params.get('compose') ?? ''}
              onCancel={() => {
                setParams({});
                navigate(basePath);
              }}
              onSend={async (to, subject, body) => {
                const t = await provider.startThread(role === 'patient' ? userId : to, role === 'patient' ? to : userId, subject, body, role === 'patient' ? 'patient' : 'clinician');
                threads.setData((list = []) => [t, ...list]);
                toast('Message sent.');
                navigate(`${basePath}/${t.id}`, { replace: true });
              }}
            />
          ) : current ? (
            <Thread
              thread={current}
              title={nameFor(current)}
              mine={mine}
              basePath={basePath}
              onReply={async (body) => {
                const t = await provider.sendMessage(current.id, role === 'patient' ? 'patient' : 'clinician', body);
                threads.setData((list = []) => [t, ...list.filter((x) => x.id !== t.id)]);
              }}
              role={role}
            />
          ) : threadId ? (
            threads.loading ? (
              <Loading lines={4} />
            ) : (
              <Empty icon="message" title="We could not find that conversation.">
                <Link to={basePath}>Back to messages</Link>
              </Empty>
            )
          ) : (
            <div className="inbox-empty">
              <Icon name="inbox" size={32} />
              <p>Choose a conversation, or start a new one.</p>
              {role === 'patient' && <p className="meta">Your care team usually replies within one business day. For anything urgent, call. In an emergency, call 911.</p>}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function Thread({ thread, title, mine, onReply, basePath, role }: { thread: MessageThread; title: string; mine: (from: string) => boolean; onReply: (body: string) => Promise<void>; basePath: string; role: 'patient' | 'provider' }) {
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  // Show the newest message: scroll the conversation, not the page.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [thread.id, thread.messages.length]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    await onReply(body.trim());
    setBody('');
    setBusy(false);
  }

  return (
    <div className="thread">
      <header className="thread-head">
        <Link to={basePath} className="icon-btn thread-back" aria-label="Back to conversations">
          <Icon name="arrowLeft" />
        </Link>
        <div>
          <h2>{thread.subject}</h2>
          <p className="meta">With {title}</p>
        </div>
      </header>
      <ol className="messages" ref={listRef}>
        {thread.messages.map((m, i) => {
          const showDay = i === 0 || thread.messages[i - 1].sentAt.slice(0, 10) !== m.sentAt.slice(0, 10);
          return (
            <li key={m.id} className={`msg ${mine(m.from) ? 'msg-mine' : 'msg-theirs'}`}>
              {showDay && <p className="msg-day">{formatDate(m.sentAt.slice(0, 10), 'long')}</p>}
              <div className="msg-bubble">
                <p className="msg-author">
                  {m.authorName}
                  <span className="meta"> · {formatTime(m.sentAt)}</span>
                </p>
                <p className="msg-body">{m.body}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <form className="reply" onSubmit={submit}>
        <label htmlFor="reply-box" className="visually-hidden">
          Reply
        </label>
        <textarea id="reply-box" className="textarea" rows={3} placeholder={role === 'patient' ? 'Write a reply to your care team' : 'Write a reply'} value={body} onChange={(e) => setBody(e.target.value)} />
        <button className="btn" type="submit" disabled={busy || !body.trim()}>
          <Icon name="send" />
          Send
        </button>
      </form>
    </div>
  );
}

function Compose({ recipients, initialTo, initialBody, onCancel, onSend }: { recipients: InboxProps['recipients']; initialTo?: string; initialBody: string; onCancel: () => void; onSend: (to: string, subject: string, body: string) => Promise<void> }) {
  const [to, setTo] = useState(initialTo && recipients.some((r) => r.id === initialTo) ? initialTo : (recipients[0]?.id ?? ''));
  const [subject, setSubject] = useState(initialBody ? 'How I have been feeling' : '');
  const [body, setBody] = useState(initialBody);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!subject.trim()) errs.subject = 'Add a short subject, like “Question about my medicine”.';
    if (!body.trim()) errs.body = 'Write your message.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    await onSend(to, subject.trim(), body.trim());
  }

  return (
    <form className="compose" onSubmit={submit} noValidate>
      <h2>New message</h2>
      <Field label="To">
        <select className="select" value={to} onChange={(e) => setTo(e.target.value)}>
          {recipients.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
              {r.note ? `, ${r.note}` : ''}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Subject" error={errors.subject}>
        <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
      </Field>
      <Field label="Message" error={errors.body}>
        <textarea className="textarea" rows={8} value={body} onChange={(e) => setBody(e.target.value)} />
      </Field>
      <div className="form-actions">
        <button className="btn" type="submit" disabled={busy}>
          <Icon name="send" />
          Send message
        </button>
        <button type="button" className="text-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
