import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { PageHead } from '../app/AppShell';
import { Icon } from '../components/Icon';
import { ChoiceGroup, Empty, Field, Loading, MultiChoice, PainScale, useTitle, useToast } from '../components/ui';
import { dayIso, daysFromToday, formatDate, formatTime, relativeDay, stamp, whenPhrase } from '../lib/dates';
import { useDirectory } from '../lib/directory';
import { useAsync } from '../lib/useAsync';
import { careTeamPhone, provider, type Appointment, type VisitPrepAnswers, type YesNo } from '../providers';
import { SummaryView } from '../visitPrep/SummaryView';
import { HESITANT_TOPICS, OVERALL, PAIN_AREAS, SYMPTOMS, activeFollowUps, alertsFor, buildSummary, emptyAnswers, type Alert } from '../visitPrep/model';
import { DateTile } from './Home';
import { usePatient } from './PatientLayout';

// ---------- The list of visits ----------

export function VisitPrepIndex() {
  useTitle('My Visit Prep');
  const { appointments } = usePatient();
  const dir = useDirectory();
  const upcoming = appointments.filter((a) => a.status === 'Scheduled' && daysFromToday(a.start) >= 0).sort((a, b) => a.start.localeCompare(b.start));
  const preps = useAsync(() => provider.listPreps({ patientId: appointments[0]?.patientId }), [appointments]);

  return (
    <>
      <PageHead
        title="My Visit Prep"
        lede="A few days before each visit, tell your care team how you have been. They read it before you arrive, so your time together goes to what matters."
      />
      {upcoming.length === 0 ? (
        <Empty icon="prep" title="No upcoming visits.">
          <p>When you book a visit, its visit prep opens here a week before.</p>
          <Link className="btn btn-sm" to="/app/appointments/book" style={{ marginTop: 12 }}>
            Book a visit
          </Link>
        </Empty>
      ) : (
        <ul className="prep-visits">
          {upcoming.map((a) => {
            const days = daysFromToday(a.start);
            const prep = preps.data?.find((p) => p.id === a.prepId);
            return (
              <li key={a.id} className="panel prep-visit">
                <DateTile iso={a.start} />
                <div className="prep-visit-main">
                  <p className="next-when">
                    {relativeDay(a.start)}, {formatTime(a.start)}
                  </p>
                  <p className="next-who">
                    {a.reason} with {dir.clinicianName(a.clinicianId)}
                  </p>
                  <p className="meta">{a.kind === 'Video' ? 'Video visit' : a.location}</p>
                </div>
                <div className="prep-visit-action">
                  {a.prepId ? (
                    <>
                      <span className="tag tag-teal">
                        <Icon name="check" />
                        Sent {prep ? stamp(prep.submittedAt) : ''}
                      </span>
                      <Link className="btn btn-sm btn-quiet" to={`/app/visit-prep/${a.id}`}>
                        See what you sent
                      </Link>
                    </>
                  ) : days <= 7 ? (
                    <>
                      <span className="tag tag-attention">Open now, about 5 minutes</span>
                      <Link className="btn btn-sm" to={`/app/visit-prep/${a.id}`}>
                        Start visit prep
                      </Link>
                    </>
                  ) : (
                    <>
                      <span className="tag">Opens {whenPhrase(dayIso(days - 7))}</span>
                      <Link className="text-btn" to={`/app/visit-prep/${a.id}`}>
                        Start early
                      </Link>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

// ---------- One visit's prep ----------

type StepId = 'feeling' | 'pain' | 'more' | 'meds' | 'else' | 'review';
const STEP_LABELS: Record<StepId, string> = {
  feeling: 'How you have been',
  pain: 'Pain',
  more: 'A few more questions',
  meds: 'Medicines',
  else: 'Anything else',
  review: 'Check and send',
};

function AlertList({ alerts, phone }: { alerts: Alert[]; phone?: string }) {
  if (!alerts.length) return null;
  return (
    <div className="prep-alerts" role="alert">
      {alerts.map((a) => (
        <div key={a.text} className={`notice ${a.level === 'urgent' ? 'notice-attention' : 'notice-critical'}`}>
          <Icon name="alert" />
          <div>
            <p>
              <strong>{a.level === 'urgent' ? 'Please do not wait for your visit.' : 'This needs help now.'}</strong> {a.text}
            </p>
            <p className="alert-actions">
              {a.level === 'emergency' && <a href="tel:911">Call 911</a>}
              {a.level === 'crisis' && <a href="tel:988">Call or text 988</a>}
              {phone && <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>Call your care team, {phone}</a>}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function SymptomRow({ label, value, onChange }: { label: string; value: YesNo | undefined; onChange: (v: YesNo) => void }) {
  return (
    <fieldset className="yn-row">
      <legend>{label}</legend>
      <div className="choices yesno">
        {(['yes', 'no'] as const).map((v) => (
          <label className="choice" key={v}>
            <input type="radio" name={label} checked={value === v} onChange={() => onChange(v)} />
            <span>
              {value === v && <Icon name="check" />}
              {v === 'yes' ? 'Yes' : 'No'}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function VisitPrepForm() {
  const { appointmentId = '' } = useParams();
  const { appointments, patient, refresh } = usePatient();
  const appt = appointments.find((a) => a.id === appointmentId);
  useTitle('My Visit Prep');
  if (!appt) {
    return (
      <Empty icon="prep" title="We could not find that visit.">
        <Link to="/app/visit-prep">See your upcoming visits</Link>
      </Empty>
    );
  }
  return <PrepFlow key={appt.id} appt={appt} patientMeds={patient.medications} onSent={refresh} />;
}

function PrepFlow({ appt, patientMeds, onSent }: { appt: Appointment; patientMeds: ReturnType<typeof usePatient>['patient']['medications']; onSent: () => void }) {
  const dir = useDirectory();
  const navigate = useNavigate();
  const toast = useToast();
  const { patient } = usePatient();
  const org = dir.organization(patient.organizationId) ?? provider.organization;
  const phone = careTeamPhone(org);
  const doctor = dir.clinicianName(appt.clinicianId);
  const doctorShort = doctor.split(' ').slice(0, 2).join(' ');

  const initial = useAsync(async () => {
    if (appt.prepId) {
      const preps = await provider.listPreps({ patientId: appt.patientId });
      return { sent: preps.find((p) => p.id === appt.prepId) };
    }
    const draft = await provider.getPrepDraft(appt.id);
    return { draft };
  }, [appt.id]);

  const [answers, setAnswers] = useState<VisitPrepAnswers | null>(null);
  const [step, setStep] = useState<StepId>('feeling');
  const [mode, setMode] = useState<'edit' | 'sent' | 'done'>('edit');
  const [saved, setSaved] = useState<string>();
  const [sending, setSending] = useState(false);
  const headRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (!initial.data) return;
    if (initial.data.sent) {
      setAnswers(initial.data.sent.answers);
      setMode('sent');
    } else {
      setAnswers({ ...emptyAnswers(patientMeds), ...initial.data.draft });
    }
  }, [initial.data, patientMeds]);

  // Autosave the draft as the patient answers.
  useEffect(() => {
    if (!answers || mode !== 'edit') return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const t = setTimeout(() => {
      void provider.savePrepDraft(appt.id, answers).then(() => setSaved(new Date().toISOString()));
    }, 600);
    return () => clearTimeout(t);
  }, [answers, appt.id, mode]);

  const groups = useMemo(() => (answers ? activeFollowUps(answers) : []), [answers]);
  const alerts = useMemo(() => (answers ? alertsFor(answers) : []), [answers]);
  const steps: StepId[] = ['feeling', 'pain', ...(groups.length ? (['more'] as StepId[]) : []), 'meds', 'else', 'review'];
  const index = Math.max(0, steps.indexOf(step));

  function go(to: StepId) {
    setStep(to);
    requestAnimationFrame(() => {
      headRef.current?.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (!answers) return <Loading lines={6} label="Loading your visit prep" />;
  const set = (patch: Partial<VisitPrepAnswers>) => setAnswers((a) => ({ ...a!, ...patch }));
  const summary = buildSummary(answers, patientMeds);

  async function send() {
    setSending(true);
    await provider.submitPrep(appt.id, answers!, summary);
    setSending(false);
    setMode('done');
    onSent();
    window.scrollTo({ top: 0 });
  }

  const header = (
    <PageHead
      eyebrow="My Visit Prep"
      title={`For your visit with ${doctor}`}
      lede={`${formatDate(appt.start, 'long')} at ${formatTime(appt.start)}, ${appt.reason.toLowerCase()}. ${appt.kind === 'Video' ? 'Video visit.' : appt.location + '.'}`}
    />
  );

  if (mode === 'done') {
    return (
      <>
        <section className="sent-panel" aria-labelledby="sent-h">
          <svg className="sent-link" viewBox="0 0 560 140" aria-hidden="true" focusable="false">
            <path className="sent-path" pathLength={1} d="M48 96 C 160 10, 300 140, 512 44" />
            <circle className="sent-node" cx="48" cy="96" r="14" />
            <circle className="sent-port" cx="512" cy="44" r="14" />
          </svg>
          <div className="sent-ends" aria-hidden="true">
            <span>You</span>
            <span>{doctorShort}</span>
          </div>
          <h1 id="sent-h" tabIndex={-1} ref={(el) => el?.focus()}>
            Sent to {doctorShort}
          </h1>
          <p className="sent-lede">
            {doctorShort} will read it before your visit {whenPhrase(appt.start)} at {formatTime(appt.start)}. If something changes before then, you can update
            it here.
          </p>
          {alerts.length > 0 && <AlertList alerts={alerts} phone={phone} />}
          <div className="form-actions">
            <Link className="btn" to="/app">
              Back to Home
            </Link>
            <button type="button" className="text-btn" onClick={() => setMode('sent')}>
              See what you sent
            </button>
          </div>
        </section>
      </>
    );
  }

  if (mode === 'sent') {
    const sent = initial.data?.sent;
    return (
      <>
        {header}
        <div className="prep-sent-head panel">
          <p>
            <span className="tag tag-teal">
              <Icon name="check" />
              Sent{sent ? ` ${stamp(sent.submittedAt)}` : ''}
            </span>{' '}
            {sent?.reviewedAt ? `Read by ${doctorShort} ${stamp(sent.reviewedAt)}.` : `${doctorShort} will read it before your visit.`}
          </p>
          <button
            type="button"
            className="btn btn-sm btn-quiet"
            onClick={() => {
              setMode('edit');
              go('feeling');
            }}
          >
            <Icon name="edit" />
            Update my answers
          </button>
        </div>
        <section className="panel" aria-label="What you sent">
          <SummaryView summary={summary} />
        </section>
      </>
    );
  }

  return (
    <>
      {header}
      <div className="prep-layout">
        <nav className="prep-steps" aria-label="Visit prep steps">
          <ol>
            {steps.map((s, i) => (
              <li key={s} className={i < index ? 'done' : i === index ? 'current' : undefined}>
                <button type="button" onClick={() => go(s)} aria-current={i === index ? 'step' : undefined} disabled={i > index + 1 && s === 'review'}>
                  <span className="n">{i < index ? <Icon name="check" size={14} /> : i + 1}</span>
                  {STEP_LABELS[s]}
                </button>
              </li>
            ))}
          </ol>
          <p className="prep-saved meta" aria-live="polite">
            {saved ? `Saved ${formatTime(saved.slice(0, 19))}. You can finish later.` : 'Your answers save as you go.'}
          </p>
        </nav>

        <section className="panel prep-panel" aria-labelledby="step-h">
          <p className="prep-count meta">
            Step {index + 1} of {steps.length}
          </p>
          <h2 id="step-h" tabIndex={-1} ref={headRef} className="prep-step-title">
            {STEP_LABELS[step]}
          </h2>

          {step === 'feeling' && (
            <div className="prep-body">
              <ChoiceGroup
                legend={`Since your last visit, how are you feeling overall?`}
                options={OVERALL}
                value={answers.overall}
                onChange={(v) => set({ overall: v })}
              />
              <div>
                <p className="field-label">In the last two weeks, have you had any of these?</p>
                <p className="hint">Tap Yes for anything you have noticed. Everything starts at No.</p>
                <div className="yn-list">
                  {SYMPTOMS.map((s) => (
                    <SymptomRow key={s.id} label={s.label} value={answers.symptoms[s.id]} onChange={(v) => set({ symptoms: { ...answers.symptoms, [s.id]: v } })} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 'pain' && (
            <div className="prep-body">
              <p className="muted">For each area, pick how much it hurts on a typical day this week. 0 means no pain.</p>
              {PAIN_AREAS.map((p) => (
                <PainScale key={p.id} legend={p.label} hint={p.hint} value={answers.pain[p.id]} onChange={(n) => set({ pain: { ...answers.pain, [p.id]: n } })} />
              ))}
            </div>
          )}

          {step === 'more' && (
            <div className="prep-body">
              <AlertList alerts={alerts} phone={phone} />
              {groups.map((g) => (
                <div key={g.id} className="followup-group">
                  <h3>{g.title}</h3>
                  <p className="why">
                    <Icon name="info" size={18} />
                    {g.why}
                  </p>
                  {g.questions.map((q) =>
                    q.type === 'yesno' ? (
                      <SymptomRow
                        key={q.id}
                        label={q.text}
                        value={answers.followUps[q.id] as YesNo | undefined}
                        onChange={(v) => set({ followUps: { ...answers.followUps, [q.id]: v } })}
                      />
                    ) : q.type === 'choice' ? (
                      <ChoiceGroup
                        key={q.id}
                        legend={q.text}
                        options={q.options ?? []}
                        value={answers.followUps[q.id] as string | undefined}
                        onChange={(v) => set({ followUps: { ...answers.followUps, [q.id]: v } })}
                      />
                    ) : (
                      <MultiChoice
                        key={q.id}
                        legend={q.text}
                        options={q.options ?? []}
                        value={(answers.followUps[q.id] as string[] | undefined) ?? []}
                        onChange={(v) => set({ followUps: { ...answers.followUps, [q.id]: v } })}
                      />
                    ),
                  )}
                </div>
              ))}
            </div>
          )}

          {step === 'meds' && (
            <div className="prep-body">
              {answers.medications.length > 0 && <p className="muted">These are the medicines on your record. Are you taking them?</p>}
              {answers.medications.map((m, i) => {
                const med = patientMeds.find((x) => x.id === m.medicationId);
                if (!med) return null;
                return (
                  <ChoiceGroup
                    key={m.medicationId}
                    legend={
                      <>
                        {med.name} {med.dose}
                        <span className="legend-sub">{med.instructions}</span>
                      </>
                    }
                    options={['Yes', 'Sometimes', 'Stopped'] as const}
                    value={m.taking}
                    onChange={(v) => {
                      const next = [...answers.medications];
                      next[i] = { ...m, taking: v };
                      set({ medications: next });
                    }}
                  />
                );
              })}
              <Field label="Any new medicines, vitamins or supplements?" hint="Include anything you buy without a prescription.">
                <textarea className="textarea" rows={2} value={answers.newMedications} onChange={(e) => set({ newMedications: e.target.value })} />
              </Field>
              <Field label="Any side effects you have noticed?">
                <textarea className="textarea" rows={2} value={answers.sideEffects} onChange={(e) => set({ sideEffects: e.target.value })} />
              </Field>
            </div>
          )}

          {step === 'else' && (
            <div className="prep-body">
              <div className="notice">
                <Icon name="lock" />
                <p>Some things are hard to bring up in the room. Anything you choose here goes only to your care team, and helps them make time for it.</p>
              </div>
              <MultiChoice
                legend="Is there anything you would like to talk about but find hard to bring up?"
                options={HESITANT_TOPICS}
                value={answers.hesitantTopics}
                onChange={(v) => set({ hesitantTopics: v })}
              />
              {answers.hesitantTopics.length > 0 && (
                <Field label="Anything you want to add about that? (optional)">
                  <textarea className="textarea" rows={2} value={answers.hesitantNote} onChange={(e) => set({ hesitantNote: e.target.value })} />
                </Field>
              )}
              <Field label="In your own words" hint="What is the most important thing you want from this visit? Anything we did not ask about?">
                <textarea className="textarea" rows={5} value={answers.ownWords} onChange={(e) => set({ ownWords: e.target.value })} />
              </Field>
            </div>
          )}

          {step === 'review' && (
            <div className="prep-body">
              <p className="muted">This is exactly what {doctorShort} will see. Tap a step on the left to change anything.</p>
              <AlertList alerts={alerts} phone={phone} />
              <SummaryView summary={summary} />
            </div>
          )}

          <div className="prep-nav">
            {index > 0 && (
              <button type="button" className="btn btn-quiet" onClick={() => go(steps[index - 1])}>
                <Icon name="arrowLeft" />
                Back
              </button>
            )}
            {step === 'review' ? (
              <button type="button" className="btn" onClick={send} disabled={sending}>
                {sending ? <span className="spinner" aria-hidden="true" /> : <Icon name="send" />}
                Send to {doctorShort}
              </button>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  go(steps[index + 1]);
                  if (step === 'pain' && groups.length) toast(`Based on your answers, ${groups.length === 1 ? 'one more set' : `${groups.length} short sets`} of questions.`);
                }}
              >
                Continue
                <Icon name="arrowRight" />
              </button>
            )}
          </div>
          {appt.prepId && (
            <p className="meta" style={{ marginTop: 12 }}>
              You already sent visit prep for this visit. Sending again replaces it.{' '}
              <button type="button" className="text-btn" onClick={() => navigate(0)}>
                Cancel changes
              </button>
            </p>
          )}
        </section>
      </div>
    </>
  );
}
