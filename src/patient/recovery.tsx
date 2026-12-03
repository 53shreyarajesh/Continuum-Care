import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { PageHead } from '../app/AppShell';
import { Icon } from '../components/Icon';
import { Empty, ErrorState, Field, Loading, PainScale, YesNo, plural, useTitle } from '../components/ui';
import { dayIso, daysFromToday, formatDate, formatTime, stamp } from '../lib/dates';
import { useDirectory } from '../lib/directory';
import { useAsync } from '../lib/useAsync';
import { careTeamPhone, provider, type CheckIn, type RecoveryPlan, type RecoveryStep } from '../providers';
import { usePatient } from './PatientLayout';

export const recoveryDay = (plan: RecoveryPlan) => 1 - daysFromToday(plan.dischargedOn);

export function stepsForToday(plan: RecoveryPlan): RecoveryStep[] {
  const day = recoveryDay(plan);
  const order = { Morning: 0, Midday: 1, 'Any time': 2, Evening: 3 };
  return plan.daily.filter((s) => !s.untilDay || day <= s.untilDay).sort((a, b) => order[a.time] - order[b.time]);
}

/** Loads everything the recovery views need for today. */
export function useRecovery() {
  const { patient } = usePatient();
  const today = dayIso(0);
  return useAsync(async () => {
    const plan = await provider.getRecoveryPlan(patient.id);
    if (!plan) return null;
    const [done, checkIns] = await Promise.all([provider.getCompletedSteps(patient.id, today), provider.listCheckIns({ patientId: patient.id })]);
    return { plan, done, checkIns, questions: provider.checkInQuestions(plan.id) };
  }, [patient.id]);
}

export type RecoveryData = NonNullable<NonNullable<ReturnType<typeof useRecovery>['data']>>;

const TIME_ICON = { Morning: 'sunrise', Midday: 'sun', 'Any time': 'clock', Evening: 'moon' } as const;

export function TodaySteps({ data, onChange, compact }: { data: RecoveryData; onChange: (done: string[]) => void; compact?: boolean }) {
  const { patient } = usePatient();
  const steps = stepsForToday(data.plan);
  const checkedInToday = data.checkIns.some((c) => c.date === dayIso(0));
  const done = new Set(data.done);
  if (checkedInToday) done.add('st-checkin');
  const count = steps.filter((s) => done.has(s.id)).length;
  const groups = (['Morning', 'Midday', 'Any time', 'Evening'] as const).map((t) => ({ time: t, steps: steps.filter((s) => s.time === t) })).filter((g) => g.steps.length);

  function toggle(id: string, value: boolean) {
    const next = value ? [...data.done, id] : data.done.filter((x) => x !== id);
    onChange(next);
    void provider.setStepDone(patient.id, dayIso(0), id, value);
  }

  return (
    <div className={`steps ${compact ? 'steps-compact' : ''}`}>
      <div className="steps-progress">
        <span className="steps-count">
          <strong className="tabular">
            {count} of {steps.length}
          </strong>{' '}
          done today
        </span>
        <span className="dot-track" aria-hidden="true">
          {steps.map((s) => (
            <i key={s.id} className={done.has(s.id) ? 'on' : ''} />
          ))}
        </span>
      </div>
      {groups.map((g) => (
        <div className="step-group" key={g.time}>
          <h3 className="step-time">
            <Icon name={TIME_ICON[g.time]} size={18} />
            {g.time}
          </h3>
          <ul>
            {g.steps.map((s) => {
              const isCheckIn = s.id === 'st-checkin';
              const on = done.has(s.id);
              return (
                <li key={s.id} className={on ? 'is-done' : undefined}>
                  {isCheckIn ? (
                    <div className="step">
                      <span className={`tick-box ${on ? 'on' : ''}`} aria-hidden="true">
                        {on && <Icon name="check" size={16} />}
                      </span>
                      <span className="step-text">
                        <strong>{s.text}</strong>
                        <span className="step-detail">{on ? 'Done. Your care team can see today’s answers.' : s.detail}</span>
                      </span>
                      {!on && (
                        <Link className="btn btn-sm step-cta" to="/app/recovery#check-in">
                          Check in
                        </Link>
                      )}
                    </div>
                  ) : (
                    <label className="step">
                      <input type="checkbox" className="visually-hidden" checked={on} onChange={(e) => toggle(s.id, e.target.checked)} />
                      <span className={`tick-box ${on ? 'on' : ''}`} aria-hidden="true">
                        {on && <Icon name="check" size={16} />}
                      </span>
                      <span className="step-text">
                        <strong>{s.text}</strong>
                        {s.detail && <span className="step-detail">{s.detail}</span>}
                      </span>
                    </label>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function CheckInForm({ data, onDone }: { data: RecoveryData; onDone: (c: CheckIn) => void }) {
  const { patient } = usePatient();
  const [pain, setPain] = useState<number>();
  const [temp, setTemp] = useState('');
  const [answers, setAnswers] = useState<Record<string, 'yes' | 'no'>>({});
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const t = temp.trim() ? Number(temp) : undefined;
    if (pain === undefined) return setError('Choose a number for your pain, from 0 to 10.');
    if (t !== undefined && (Number.isNaN(t) || t < 93 || t > 108)) return setError('Enter your temperature in °F, like 98.6. Leave it blank if you did not take it.');
    if (data.questions.some((q) => !answers[q.id])) return setError('Answer each yes or no question.');
    setError('');
    setBusy(true);
    const c = await provider.submitCheckIn({ patientId: patient.id, date: dayIso(0), painScore: pain, temperatureF: t, answers, note: note.trim() || undefined });
    setBusy(false);
    onDone(c);
  }

  return (
    <form className="checkin-form" onSubmit={submit} noValidate>
      <PainScale legend="How much pain do you have right now?" hint="0 is no pain. 10 is the worst you can imagine." value={pain} onChange={setPain} />
      <Field label="Your temperature (°F)" hint="Optional. Take it before you fill this in.">
        <input className="input temp-input" inputMode="decimal" placeholder="98.6" value={temp} onChange={(e) => setTemp(e.target.value.replace(/[^\d.]/g, ''))} />
      </Field>
      {data.questions.map((q) => (
        <YesNo key={q.id} legend={q.text} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />
      ))}
      <Field label="Anything else? (optional)">
        <textarea className="textarea" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      {error && (
        <p className="field-error" role="alert">
          <Icon name="alert" />
          {error}
        </p>
      )}
      <div>
        <button className="btn" type="submit" disabled={busy}>
          {busy && <span className="spinner" aria-hidden="true" />}
          Send today’s check-in
        </button>
      </div>
    </form>
  );
}

function CheckInResult({ checkIn, plan, phone, onEdit }: { checkIn: CheckIn; plan: RecoveryPlan; phone?: string; onEdit: () => void }) {
  const dir = useDirectory();
  const who = dir.clinicianName(plan.clinicianId);
  if (checkIn.flags.length) {
    return (
      <div className="checkin-result is-flagged" role="status">
        <p className="checkin-result-title">
          <Icon name="alert" />
          Your care team has been told
        </p>
        <p>
          A few answers today need a closer look: <strong>{checkIn.flags.join('; ')}</strong>. {who.split(' ').slice(0, 2).join(' ')}’s team sees this
          now and may call you today.
        </p>
        <p>
          Please call {phone ? <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a> : 'your own care team'} if you have not heard from them in a
          couple of hours, or sooner if it is getting worse. For trouble breathing, chest pain, or if you feel very unwell, call 911.
        </p>
        <button type="button" className="text-btn" onClick={onEdit}>
          Change today’s answers
        </button>
      </div>
    );
  }
  return (
    <div className="checkin-result" role="status">
      <p className="checkin-result-title">
        <Icon name="checkCircle" />
        Checked in at {formatTime(checkIn.at)}
      </p>
      <p>
        Pain {checkIn.painScore} of 10{checkIn.temperatureF ? `, ${checkIn.temperatureF.toFixed(1)}°F` : ''}. {who}’s team can see your answers. Nothing
        stood out, so there is nothing more to do today.
      </p>
      <button type="button" className="text-btn" onClick={onEdit}>
        Change today’s answers
      </button>
    </div>
  );
}

export function PainTrend({ checkIns }: { checkIns: CheckIn[] }) {
  const list = [...checkIns].sort((a, b) => a.date.localeCompare(b.date)).slice(-10);
  if (list.length < 2) return null;
  const w = 320;
  const h = 96;
  const x = (i: number) => 12 + (i * (w - 24)) / (list.length - 1);
  const y = (p: number) => 10 + ((10 - p) * (h - 20)) / 10;
  return (
    <figure className="pain-trend">
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Pain over the last ${list.length} check-ins: ${list.map((c) => c.painScore).join(', ')}`}>
        <line x1="0" x2={w} y1={y(0)} y2={y(0)} className="pt-base" />
        <polyline points={list.map((c, i) => `${x(i)},${y(c.painScore)}`).join(' ')} className="pt-line" />
        {list.map((c, i) => (
          <circle key={c.id} cx={x(i)} cy={y(c.painScore)} r={c.flags.length ? 5 : 4} className={c.flags.length ? 'pt-flag' : 'pt-dot'} />
        ))}
      </svg>
      <figcaption className="meta">
        Pain, last {list.length} check-ins: {list[0].painScore} → {list[list.length - 1].painScore}
      </figcaption>
    </figure>
  );
}

export function Recovery() {
  useTitle('My recovery plan');
  const recovery = useRecovery();
  const dir = useDirectory();
  const { patient } = usePatient();
  const [editing, setEditing] = useState(false);
  const org = dir.organization(patient.organizationId) ?? provider.organization;
  const phone = careTeamPhone(org);

  if (recovery.loading && !recovery.data) return <Loading lines={6} />;
  if (recovery.error) return <ErrorState error={recovery.error} retry={recovery.reload} what="your recovery plan" />;
  const data = recovery.data;
  if (!data) {
    return (
      <>
        <PageHead title="My recovery plan" />
        <Empty icon="activity" title="You do not have a recovery plan right now.">
          <p>After a hospital stay or a procedure, your care team’s instructions show up here as simple steps for each day.</p>
        </Empty>
      </>
    );
  }

  const { plan } = data;
  const day = recoveryDay(plan);
  const today = data.checkIns.find((c) => c.date === dayIso(0));
  const past = data.checkIns.filter((c) => c.date !== dayIso(0));
  const followUp = plan.followUpAppointmentId;

  return (
    <>
      <PageHead
        eyebrow={`Day ${day} of recovery`}
        title={plan.title}
        lede={`From ${dir.clinicianName(plan.clinicianId)}. Home from ${plan.fromStay} on ${formatDate(plan.dischargedOn, 'long')}.`}
      />

      <ol className="phases" aria-label="Recovery phases">
        {plan.phases.map((p) => {
          const state = day > p.toDay ? 'past' : day >= p.fromDay ? 'now' : 'next';
          return (
            <li key={p.label} className={`phase phase-${state}`} aria-current={state === 'now' ? 'step' : undefined}>
              <p className="phase-label">
                {p.label}
                {state === 'now' && <span className="tag tag-teal">You are here</span>}
              </p>
              <ul>
                {p.goals.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <div className="recovery-grid-app">
        <section className="panel" aria-labelledby="today-h">
          <h2 id="today-h" className="panel-title">
            Today, {formatDate(dayIso(0), 'long')}
          </h2>
          <TodaySteps data={data} onChange={(done) => recovery.setData({ ...data, done })} />
        </section>

        <div className="recovery-side">
          <section className="panel" id="check-in" aria-labelledby="checkin-h">
            <h2 id="checkin-h" className="panel-title">
              Today’s check-in
            </h2>
            {today && !editing ? (
              <CheckInResult checkIn={today} plan={plan} phone={phone} onEdit={() => setEditing(true)} />
            ) : (
              <>
                <p className="panel-lede">Two minutes. Your care team reads every check-in, and hears straight away if something looks off.</p>
                <CheckInForm
                  data={data}
                  onDone={(c) => {
                    recovery.setData({ ...data, checkIns: [c, ...data.checkIns.filter((x) => x.date !== c.date)] });
                    setEditing(false);
                  }}
                />
              </>
            )}
          </section>

          <section className="panel warning-panel" aria-labelledby="warn-h">
            <h2 id="warn-h" className="panel-title">
              When to call
            </h2>
            <ul className="warning-list">
              {plan.warningSigns.map((w) => (
                <li key={w.text} className={w.urgent ? 'urgent' : undefined}>
                  <Icon name={w.urgent ? 'alert' : 'info'} size={20} />
                  <span>
                    {w.text}
                    <span className="meta">{w.urgent ? 'Call your care team today' : 'Mention it in your check-in'}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="warning-call">
              {phone ? (
                <a className="btn btn-quiet btn-sm" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
                  <Icon name="phone" />
                  {org.shortName} {phone}
                </a>
              ) : 'For medical concerns, use the care team number on your discharge instructions.'}
            </p>
          </section>
        </div>
      </div>

      <section className="panel history-panel" aria-labelledby="hist-h">
        <div className="panel-head">
          <h2 id="hist-h" className="panel-title">
            Past check-ins
          </h2>
          <PainTrend checkIns={data.checkIns} />
        </div>
        {past.length === 0 ? (
          <p className="muted">Your check-ins will appear here, so you and your care team can see how you are trending.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col" className="num">
                    Pain
                  </th>
                  <th scope="col" className="num">
                    Temp
                  </th>
                  <th scope="col">Anything that stood out</th>
                  <th scope="col">Seen by care team</th>
                </tr>
              </thead>
              <tbody>
                {past.map((c) => (
                  <tr key={c.id}>
                    <td>{stamp(c.at)}</td>
                    <td className="num tabular">{c.painScore}</td>
                    <td className="num tabular">{c.temperatureF ? `${c.temperatureF.toFixed(1)}°F` : '–'}</td>
                    <td>{c.flags.length ? <span className="tag tag-attention">{c.flags.join('; ')}</span> : <span className="muted">Nothing</span>}</td>
                    <td>{c.reviewedAt ? stamp(c.reviewedAt) : <span className="muted">Not yet</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="meta" style={{ marginTop: 12 }}>
          {plural(data.checkIns.length, 'check-in')} since {formatDate(plan.dischargedOn, 'short')}.
          {followUp && (
            <>
              {' '}
              <Link to="/app/appointments">See your follow-up visit</Link>.
            </>
          )}
        </p>
      </section>
    </>
  );
}
