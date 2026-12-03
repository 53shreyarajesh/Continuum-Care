import { useState } from 'react';
import { Link } from 'react-router';
import { Icon } from '../components/Icon';
import { Dialog, Empty, ErrorState, Loading, plural, useTitle, useToast } from '../components/ui';
import { ageFrom, dayIso, daysFromToday, formatDate, formatTime, parse, stamp } from '../lib/dates';
import { useAsync } from '../lib/useAsync';
import { usePauseOffscreen } from '../lib/usePauseOffscreen';
import { provider, type Appointment, type VisitPrep } from '../providers';
import { SummaryView } from '../visitPrep/SummaryView';
import { useProvider } from './ProviderLayout';

/** Visit prep state for one appointment, as a tag. */
export function PrepTag({ prep }: { prep?: VisitPrep }) {
  if (!prep) return <span className="tag">No visit prep</span>;
  if (!prep.reviewedAt)
    return (
      <span className="tag tag-teal">
        <Icon name="prep" />
        Visit prep, new
      </span>
    );
  return (
    <span className="tag">
      <Icon name="check" />
      Prep read
    </span>
  );
}

/** Read a visit prep in a dialog, and mark it read. */
export function PrepDialog({ prep, name, onClose, onRead }: { prep: VisitPrep | null; name: string; onClose: () => void; onRead: (id: string) => void }) {
  const toast = useToast();
  return (
    <Dialog open={!!prep} onClose={onClose} title={`Visit prep from ${name}`} wide>
      {prep && (
        <>
          <p className="meta prep-dialog-meta">Sent {stamp(prep.submittedAt)} at {formatTime(prep.submittedAt)}</p>
          <SummaryView summary={prep.summary} firstName={name.split(' ')[0]} />
          <div className="dialog-actions">
            <Link className="btn btn-quiet" to={`/provider/patients/${prep.patientId}`}>
              Open chart
            </Link>
            {!prep.reviewedAt ? (
              <button
                type="button"
                className="btn"
                onClick={async () => {
                  await provider.markPrepReviewed(prep.id);
                  onRead(prep.id);
                  toast('Marked as read.');
                  onClose();
                }}
              >
                <Icon name="check" />
                Mark as read
              </button>
            ) : (
              <button type="button" className="btn" onClick={onClose}>
                Done
              </button>
            )}
          </div>
        </>
      )}
    </Dialog>
  );
}

// The clinic day runs 8:00 to 17:00 across a 1000 x 120 box.
const DAY_START = 8 * 60;
const DAY_END = 17 * 60;
const xAt = (mins: number) => 40 + ((Math.min(Math.max(mins, DAY_START), DAY_END) - DAY_START) / (DAY_END - DAY_START)) * 920;
const minsOf = (iso: string) => {
  const d = parse(iso);
  return d.getHours() * 60 + d.getMinutes();
};

/** The day as one line: done in teal, still to come in dots, each visit a stop. */
function DayLine({ visits, preps }: { visits: Appointment[]; preps: Map<string, VisitPrep> }) {
  const ref = usePauseOffscreen<HTMLDivElement>();
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const nx = xAt(nowMins);
  const inClinic = nowMins > DAY_START && nowMins < DAY_END;
  const hours = [8, 10, 12, 14, 16];

  return (
    <div className="dayline" ref={ref}>
      <svg viewBox="0 0 1000 120" aria-hidden="true" focusable="false">
        {nx > 40 && <path className="dayline-done" d={`M40 64 H${nx}`} />}
        {nx < 960 && <path className="dayline-ahead" d={`M${nx} 64 H960`} />}
        {hours.map((h) => (
          <text key={h} x={xAt(h * 60)} y="112" className="dayline-hour">
            {h === 12 ? '12 pm' : h > 12 ? `${h - 12} pm` : `${h} am`}
          </text>
        ))}
        {visits.map((a) => {
          const x = xAt(minsOf(a.start));
          const done = a.status === 'Completed' || a.status === 'No-show';
          const prep = preps.get(a.id);
          return <circle key={a.id} cx={x} cy="64" r={done ? 7 : 10} className={done ? 'stop-done' : prep ? 'stop-prep' : 'stop-open'} />;
        })}
        {inClinic && (
          <g transform={`translate(${nx} 64)`}>
            <circle className="ring" r="54" />
            <circle className="ring" r="54" />
            <circle className="ring" r="54" />
            <circle className="dayline-now" r="6" />
          </g>
        )}
      </svg>
      {inClinic && (
        <span className="dayline-label" style={{ left: `${nx / 10}%` }}>
          Now
        </span>
      )}
      <ul className="dayline-key" aria-label="Key">
        <li>
          <i className="key-done" /> Seen
        </li>
        <li>
          <i className="key-prep" /> Visit prep in
        </li>
        <li>
          <i className="key-open" /> No prep yet
        </li>
      </ul>
    </div>
  );
}

export function ProviderHome() {
  useTitle('Today');
  const { clinician, patientName, patients, tick, refresh } = useProvider();
  const toast = useToast();
  const [reading, setReading] = useState<VisitPrep | null>(null);
  const data = useAsync(
    () =>
      Promise.all([
        provider.listAppointments({ clinicianId: clinician.id, from: dayIso(0), to: dayIso(0) }),
        provider.listPreps({ clinicianId: clinician.id }),
        provider.listCheckIns({ clinicianId: clinician.id, flaggedOnly: true }),
        provider.listReferrals({ fromClinicianId: clinician.id }),
        provider.listThreads({ clinicianId: clinician.id }),
      ]),
    [clinician.id, tick],
  );

  const surname = clinician.name.split(' ').slice(-1)[0];
  const head = (
    <p className="page-eyebrow">
      {formatDate(dayIso(0), 'long')} · {clinician.department}
    </p>
  );

  if (data.error) return <ErrorState error={data.error} retry={data.reload} what="today’s schedule" />;
  if (!data.data)
    return (
      <>
        <section className="home-hero provider-hero">
          <div>
            {head}
            <Loading lines={3} />
          </div>
        </section>
      </>
    );

  const [appts, preps, flagged, referrals, threads] = data.data;
  const visits = appts.filter((a) => a.status !== 'Cancelled');
  const prepByAppt = new Map(preps.map((p) => [p.appointmentId, p]));
  const prepsToday = visits.filter((a) => prepByAppt.has(a.id)).length;
  const left = visits.filter((a) => a.status === 'Scheduled' || a.status === 'Checked in').length;
  const newPreps = preps.filter((p) => !p.reviewedAt && !visits.some((a) => a.id === p.appointmentId));
  const unreadPreps = preps.filter((p) => !p.reviewedAt);
  const toReview = flagged.filter((c) => !c.reviewedAt);
  const unbooked = referrals.filter((r) => r.status === 'Referred').sort((a, b) => (a.bookBy ?? '9').localeCompare(b.bookBy ?? '9'));
  const unread = threads.filter((t) => t.messages.some((m) => !m.readByClinician));
  const patient = (id: string) => patients.find((p) => p.id === id);
  const markRead = (id: string) => {
    data.setData([appts, preps.map((p) => (p.id === id ? { ...p, reviewedAt: new Date().toISOString() } : p)), flagged, referrals, threads]);
    refresh();
  };

  return (
    <>
      <section className="home-hero provider-hero" aria-labelledby="today-h">
        <div className="home-hero-copy">
          {head}
          <h1 id="today-h" className="home-hero-title">
            {visits.length} {visits.length === 1 ? 'visit' : 'visits'}
            <span>today, Dr. {surname}</span>
          </h1>
          <p className="home-hero-lede">
            {left === 0 ? 'Everyone has been seen. ' : `${plural(left, 'visit')} still to come. `}
            {prepsToday === 0 ? 'No one has sent visit prep yet.' : `${prepsToday} of ${visits.length} sent visit prep, so you can read how they have been before they walk in.`}
          </p>
          <div className="home-hero-actions">
            {unreadPreps.length > 0 && (
              <button type="button" className="btn" onClick={() => setReading(unreadPreps[0])}>
                Read new visit prep ({unreadPreps.length})
                <Icon name="arrowRight" />
              </button>
            )}
            <Link className="btn btn-outline" to="/provider/appointments">
              This week
            </Link>
          </div>
        </div>
        <DayLine visits={visits} preps={prepByAppt} />
      </section>

      <div className="home-grid">
        <section className="panel" aria-labelledby="visits-h">
          <div className="panel-head">
            <h2 id="visits-h" className="panel-title">
              Today’s visits
            </h2>
            <Link className="arrow-link" to="/provider/appointments">
              Week
              <Icon name="arrowRight" />
            </Link>
          </div>
          {visits.length === 0 ? (
            <Empty icon="calendar" title="No visits today." />
          ) : (
            <ol className="visit-list">
              {visits.map((a) => {
                const p = patient(a.patientId);
                const prep = prepByAppt.get(a.id);
                const done = a.status === 'Completed' || a.status === 'No-show';
                return (
                  <li key={a.id} className={`visit-row ${done ? 'is-done' : ''}`}>
                    <span className="visit-time">{formatTime(a.start)}</span>
                    <span className="visit-who">
                      <Link to={`/provider/patients/${a.patientId}`}>{patientName(a.patientId)}</Link>
                      <span className="meta">
                        {p ? `${ageFrom(p.dateOfBirth)}, ${p.sex.toLowerCase()} · ` : ''}
                        {a.reason}
                        {a.kind === 'Video' ? ' · Video' : ''}
                      </span>
                    </span>
                    <span className="visit-side">
                      {done && <span className="tag">{a.status === 'No-show' ? 'No-show' : 'Seen'}</span>}
                      {prep ? (
                        <button type="button" className={`btn btn-sm ${prep.reviewedAt || done ? 'btn-quiet' : ''}`} onClick={() => setReading(prep)}>
                          <Icon name="prep" />
                          {prep.reviewedAt ? 'Prep read' : 'Read prep'}
                        </button>
                      ) : (
                        !done && <PrepTag />
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <div className="home-side">
          <section className="panel" aria-labelledby="flag-h">
            <h2 id="flag-h" className="panel-title">
              Check-ins to look at
            </h2>
            {toReview.length === 0 ? (
              <p className="muted">Nothing flagged. Recovery check-ins that look off show up here.</p>
            ) : (
              <ul className="mini-list">
                {toReview.map((c) => (
                  <li key={c.id} className="flag-row">
                    <div>
                      <Link to={`/provider/patients/${c.patientId}#checkins`}>
                        <strong>{patientName(c.patientId)}</strong>
                      </Link>
                      <span className="meta">
                        {stamp(c.at)} · pain {c.painScore} of 10{c.temperatureF ? ` · ${c.temperatureF}°F` : ''}
                      </span>
                      <span className="flag-text">
                        <Icon name="alert" size={16} />
                        {c.flags.join('. ')}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-quiet"
                      onClick={async () => {
                        await provider.markCheckInReviewed(c.id);
                        data.setData([appts, preps, flagged.map((x) => (x.id === c.id ? { ...x, reviewedAt: new Date().toISOString() } : x)), referrals, threads]);
                        toast('Check-in marked as reviewed.');
                      }}
                    >
                      Reviewed
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {newPreps.length > 0 && (
            <section className="panel" aria-labelledby="newprep-h">
              <h2 id="newprep-h" className="panel-title">
                New visit prep
              </h2>
              <ul className="mini-list">
                {newPreps.map((p) => {
                  const a = appts.find((x) => x.id === p.appointmentId);
                  return (
                    <li key={p.id}>
                      <button type="button" className="row-btn" onClick={() => setReading(p)}>
                        <span>
                          <strong>{patientName(p.patientId)}</strong>
                          <span className="meta">
                            Sent {stamp(p.submittedAt)}
                            {a ? ` · visit ${formatDate(a.start, 'medium')}` : ''}
                            {p.summary.attention.length > 0 ? ' · needs attention' : ''}
                          </span>
                        </span>
                        <Icon name="chevronRight" size={20} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="panel" aria-labelledby="refs-h">
            <h2 id="refs-h" className="panel-title">
              Referrals not booked yet
            </h2>
            {unbooked.length === 0 ? (
              <p className="muted">Every referral you made has been booked.</p>
            ) : (
              <ul className="mini-list">
                {unbooked.slice(0, 5).map((r) => {
                  const late = r.bookBy && daysFromToday(r.bookBy) < 14;
                  return (
                    <li key={r.id}>
                      <Link to={`/provider/patients/${r.patientId}#referrals`}>
                        <span>
                          <strong>{patientName(r.patientId)}</strong>
                          <span className="meta">
                            {r.toSpecialty}, sent {formatDate(r.referredOn, 'short')}
                            {r.bookBy ? ` · book by ${formatDate(r.bookBy, 'short')}` : ''}
                          </span>
                        </span>
                        {late ? <span className="tag tag-attention">Soon</span> : <Icon name="chevronRight" size={20} />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="panel" aria-labelledby="pmsg-h">
            <div className="panel-head">
              <h2 id="pmsg-h" className="panel-title">
                Messages
              </h2>
              <Link className="arrow-link" to="/provider/messages">
                All
                <Icon name="arrowRight" />
              </Link>
            </div>
            {unread.length === 0 ? (
              <p className="muted">No new messages.</p>
            ) : (
              <ul className="mini-list">
                {unread.map((t) => (
                  <li key={t.id}>
                    <Link to={`/provider/messages/${t.id}`}>
                      <span>
                        <strong>
                          <span className="unread-dot" aria-hidden="true" />
                          {patientName(t.patientId)}
                        </strong>
                        <span className="meta">
                          {t.subject} · {stamp(t.messages[t.messages.length - 1].sentAt)}
                        </span>
                      </span>
                      <Icon name="chevronRight" size={20} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <PrepDialog prep={reading} name={reading ? patientName(reading.patientId) : ''} onClose={() => setReading(null)} onRead={markRead} />
    </>
  );
}
