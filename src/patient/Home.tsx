import { Link, useLocation } from 'react-router';
import { Icon } from '../components/Icon';
import { Empty, Loading, useTitle } from '../components/ui';
import { dayIso, daysFromToday, formatDate, formatTime, relativeDay, stamp, whenPhrase } from '../lib/dates';
import { useDirectory } from '../lib/directory';
import { useAsync } from '../lib/useAsync';
import { usePauseOffscreen } from '../lib/usePauseOffscreen';
import { provider, type Appointment, type RecoveryPlan } from '../providers';
import { usePatient } from './PatientLayout';
import { TodaySteps, recoveryDay, useRecovery } from './recovery';

export function DateTile({ iso }: { iso: string }) {
  return (
    <span className="date-tile" aria-hidden="true">
      <span>{formatDate(iso, 'weekday')}</span>
      <strong>{formatDate(iso, 'dayNum')}</strong>
    </span>
  );
}

function PrepState({ a }: { a: Appointment }) {
  const days = daysFromToday(a.start);
  if (a.prepId)
    return (
      <span className="tag tag-teal">
        <Icon name="check" />
        Visit prep sent
      </span>
    );
  if (days <= 7)
    return (
      <span className="tag tag-attention">
        <Icon name="prep" />
        Visit prep open now
      </span>
    );
  return <span className="tag">Visit prep opens {formatDate(dayIso(days - 7), 'short')}</span>;
}

type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const d = (...p: Pt[]) => `M${p[0]} C ${p[1]}, ${p[2]}, ${p[3]}`;
// The road from leaving hospital to the next visit, in a 640 x 190 box.
const ROAD: [Pt, Pt, Pt, Pt] = [
  [40, 140],
  [250, 175],
  [390, 25],
  [600, 48],
];
const pct = ([x, y]: Pt) => ({ left: `${(x / 640) * 100}%`, top: `${(y / 190) * 100}%` });
const shortName = (name: string) => {
  const w = name.split(' ');
  return w[0] === 'Dr.' ? `Dr. ${w[w.length - 1]}` : w[0];
};

/** Where you are between leaving hospital (or today) and your next visit. */
function RoadArt({ plan, next, doctor }: { plan?: RecoveryPlan; next?: Appointment; doctor: string }) {
  const ref = usePauseOffscreen<HTMLDivElement>();
  const startIso = plan?.dischargedOn ?? dayIso(0);
  const endIso = next?.start ?? dayIso(Math.max(28 - (1 - daysFromToday(startIso)), 7));
  const total = Math.max(1, daysFromToday(endIso) - daysFromToday(startIso));
  const t = plan ? Math.min(0.85, Math.max(0.15, -daysFromToday(startIso) / total)) : 0;

  // Split the curve at today: the part behind you, and the part still to go.
  const [p0, p1, p2, p3] = ROAD;
  const p01 = lerp(p0, p1, t), p12 = lerp(p1, p2, t), p23 = lerp(p2, p3, t);
  const p012 = lerp(p01, p12, t), p123 = lerp(p12, p23, t);
  const now = lerp(p012, p123, t);

  return (
    <div className="road" ref={ref}>
      <div className="road-art">
        <svg viewBox="0 0 640 190" aria-hidden="true" focusable="false">
          {plan && <path className="road-done" d={d(p0, p01, p012, now)} />}
          <path className="road-ahead" d={d(now, p123, p23, p3)} />
          {plan && <circle className="road-start" cx={p0[0]} cy={p0[1]} r="7" />}
          <g transform={`translate(${now[0]} ${now[1]})`}>
            <circle className="ring" r="70" />
            <circle className="ring" r="70" />
            <circle className="ring" r="70" />
            <circle className="road-now" r="13" />
          </g>
          <circle className="road-end" cx={p3[0]} cy={p3[1]} r="14" />
        </svg>
        <span className="road-label road-label-now" style={pct(now)}>
          Today
        </span>
        {plan && (
          <span className="road-label road-label-start" style={pct(p0)}>
            <strong>Home from hospital</strong>
            {formatDate(startIso, 'short')}
          </span>
        )}
        <span className="road-label road-label-end" style={pct(p3)}>
          <strong>{next ? shortName(doctor) : 'Day 28'}</strong>
          {next ? `${formatDate(endIso, 'weekday')}, ${formatDate(endIso, 'short')}` : 'Back to normal'}
        </span>
      </div>
    </div>
  );
}

export function Home() {
  useTitle('Home');
  const { patient, appointments } = usePatient();
  const dir = useDirectory();
  const location = useLocation();
  const welcome = (location.state as { welcome?: boolean } | null)?.welcome;
  const recovery = useRecovery();
  const extras = useAsync(
    () => Promise.all([provider.listReferrals({ patientId: patient.id }), provider.listThreads({ patientId: patient.id })]),
    [patient.id],
  );

  const upcoming = appointments.filter((a) => a.status === 'Scheduled' && daysFromToday(a.start) >= 0).sort((a, b) => a.start.localeCompare(b.start));
  const next = upcoming.find((a) => a.clinicianId === patient.primaryClinicianId) ?? upcoming[0];
  const others = upcoming.filter((a) => a !== next).slice(0, 3);
  const [referrals = [], threads = []] = extras.data ?? [];
  const toBook = referrals.filter((r) => r.status === 'Referred');
  const unread = threads.filter((t) => t.messages.some((m) => !m.readByPatient));
  const name = patient.preferredName ?? patient.firstName;

  const plan = recovery.data?.plan;
  const doctor = next ? dir.clinicianName(next.clinicianId) : '';
  const prepOpen = !!next && !next.prepId && daysFromToday(next.start) <= 7;
  const them = (next && dir.clinician(next.clinicianId)?.pronouns?.split('/')[1]) || 'them';

  return (
    <>
      <section className="home-hero" aria-labelledby="home-h">
        <div className="home-hero-copy">
          <p className="page-eyebrow">{formatDate(dayIso(0), 'long')}</p>
          {recovery.loading && !recovery.data ? (
            <h1 id="home-h" className="home-hero-title">
              Hello, {name}
            </h1>
          ) : plan ? (
            <h1 id="home-h" className="home-hero-title">
              Day {recoveryDay(plan)}
              <span>of your recovery, {name}</span>
            </h1>
          ) : next ? (
            <h1 id="home-h" className="home-hero-title home-hero-title-sm">
              {relativeDay(next.start)}
              <span>your visit with {shortName(doctor)}, {name}</span>
            </h1>
          ) : (
            <h1 id="home-h" className="home-hero-title home-hero-title-sm">
              Hello, {name}
              <span>Book a visit and your care starts here.</span>
            </h1>
          )}
          <p className="home-hero-lede">
            {next
              ? prepOpen
                ? `Your visit with ${shortName(doctor)} is ${whenPhrase(next.start)}. Tell ${them} how you have been first, so the visit starts on what matters.`
                : next.prepId
                  ? `Your visit with ${shortName(doctor)} is ${whenPhrase(next.start)}. Your visit prep is with ${them}.`
                  : `Your visit with ${shortName(doctor)} is ${whenPhrase(next.start)}.`
              : 'You have no visits booked yet.'}
          </p>
          <div className="home-hero-actions">
            {prepOpen ? (
              <Link className="btn" to={`/app/visit-prep/${next!.id}`}>
                Start visit prep
                <Icon name="arrowRight" />
              </Link>
            ) : !next ? (
              <Link className="btn" to="/app/appointments/book">
                Book a visit
              </Link>
            ) : null}
            {plan && (
              <Link className="btn btn-outline" to="/app/recovery#check-in">
                Today’s check-in
              </Link>
            )}
          </div>
        </div>
        <RoadArt plan={plan} next={next} doctor={doctor} />
      </section>

      {welcome && (
        <div className="notice welcome-notice" role="status">
          <Icon name="checkCircle" />
          <p>
            <strong>Your account is ready.</strong> We connected you to {dir.organization(patient.organizationId)?.name}. Book your first visit, or add your
            health history in My Records so your doctor has it before you meet.
          </p>
        </div>
      )}

      <div className="home-grid">
        <section className="panel today-panel" aria-labelledby="today-h">
          <div className="panel-head">
            <div>
              <h2 id="today-h" className="panel-title">
                Today
              </h2>
              {plan && <p className="panel-sub">{plan.title}</p>}
            </div>
            {plan && (
              <Link className="arrow-link" to="/app/recovery">
                Full plan
                <Icon name="arrowRight" />
              </Link>
            )}
          </div>
          {recovery.loading && !recovery.data ? (
            <Loading lines={5} />
          ) : recovery.data ? (
            <TodaySteps data={recovery.data} onChange={(done) => recovery.setData({ ...recovery.data!, done })} compact />
          ) : (
            <Empty icon="checkCircle" title="Nothing to do today.">
              <p>
                After a hospital stay or a procedure, your daily steps show up here. Until then, you can{' '}
                <Link to="/app/appointments/book">book a visit</Link> or <Link to="/app/records#history">add your health history</Link>.
              </p>
            </Empty>
          )}
        </section>

        <div className="home-side">
          <section className="panel" aria-labelledby="next-h">
            <h2 id="next-h" className="panel-title">
              Next visit
            </h2>
            {next ? (
              <>
                <div className="next-visit">
                  <DateTile iso={next.start} />
                  <div>
                    <p className="next-when">
                      {relativeDay(next.start)}, {formatTime(next.start)}
                    </p>
                    <p className="next-who">
                      {next.reason} with {dir.clinicianName(next.clinicianId)}
                    </p>
                    <p className="meta">
                      {next.kind === 'Video' ? 'Video visit' : next.location}
                    </p>
                  </div>
                </div>
                <div className="next-prep">
                  <PrepState a={next} />
                </div>
                {others.length > 0 && (
                  <ul className="mini-list">
                    {others.map((a) => (
                      <li key={a.id}>
                        <Link to="/app/appointments">
                          <span>
                            <strong>{relativeDay(a.start)}</strong>, {formatTime(a.start)}
                            <span className="meta">
                              {a.reason}, {dir.clinicianName(a.clinicianId)}
                            </span>
                          </span>
                          {a.prepId ? <Icon name="checkCircle" label="Visit prep sent" size={20} /> : <Icon name="chevronRight" size={20} />}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <Empty icon="calendar" title="No visits booked.">
                <Link className="btn btn-sm" to="/app/appointments/book">
                  Book a visit
                </Link>
              </Empty>
            )}
          </section>

          <section className="panel" aria-labelledby="ref-h">
            <h2 id="ref-h" className="panel-title">
              Referrals to book
            </h2>
            {extras.loading && !extras.data ? (
              <Loading lines={2} />
            ) : toBook.length === 0 ? (
              <p className="muted">None waiting. When a doctor refers you somewhere, it shows up here until it is booked.</p>
            ) : (
              <ul className="mini-list">
                {toBook.map((r) => (
                  <li key={r.id} className="ref-row">
                    <span>
                      <strong>{r.toSpecialty}</strong>
                      <span className="meta">
                        {r.toName}
                        {r.bookBy ? `. Book by ${formatDate(r.bookBy, 'short')}` : ''}
                      </span>
                    </span>
                    <Link className="btn btn-sm btn-quiet" to={`/app/appointments/book?referral=${r.id}`}>
                      Book
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel" aria-labelledby="msg-h">
            <div className="panel-head">
              <h2 id="msg-h" className="panel-title">
                Messages
              </h2>
              <Link className="arrow-link" to="/app/messages">
                All
                <Icon name="arrowRight" />
              </Link>
            </div>
            {extras.loading && !extras.data ? (
              <Loading lines={2} />
            ) : unread.length === 0 ? (
              <p className="muted">No new messages.</p>
            ) : (
              <ul className="mini-list">
                {unread.map((t) => {
                  const last = t.messages[t.messages.length - 1];
                  return (
                    <li key={t.id}>
                      <Link to={`/app/messages/${t.id}`}>
                        <span>
                          <strong>
                            <span className="unread-dot" aria-hidden="true" />
                            {last.authorName.split(',')[0]}
                          </strong>
                          <span className="meta">
                            {t.subject} · {stamp(last.sentAt)}
                          </span>
                        </span>
                        <Icon name="chevronRight" size={20} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
