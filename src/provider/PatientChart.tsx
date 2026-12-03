import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Icon } from '../components/Icon';
import { ScanImage } from '../components/ScanImage';
import { Dialog, Empty, ErrorState, Loading, initials, useTitle, useToast } from '../components/ui';
import { ageFrom, daysFromToday, formatDate, formatTime, stamp } from '../lib/dates';
import { useDirectory } from '../lib/directory';
import { useAsync } from '../lib/useAsync';
import { VisitSummaryBody } from '../patient/Appointments';
import { InsuranceCard, ReferralTag, SectionNav } from '../patient/Records';
import { PainTrend } from '../patient/recovery';
import { provider, type ImagingStudy, type VisitSummary } from '../providers';
import { SummaryView } from '../visitPrep/SummaryView';
import { fullName, useProvider } from './ProviderLayout';

const SECTIONS = [
  { id: 'overview', label: 'At a glance' },
  { id: 'prep', label: 'Visit prep' },
  { id: 'checkins', label: 'Recovery check-ins' },
  { id: 'imaging', label: 'Imaging and scans' },
  { id: 'medicines', label: 'Medicines' },
  { id: 'history', label: 'Health history' },
  { id: 'family', label: 'Family history' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'visits', label: 'Past visits' },
  { id: 'insurance', label: 'Insurance' },
];

/** A dark reading room: zoom, invert, and the radiologist's impression. */
function ScanViewer({ study }: { study: ImagingStudy }) {
  const [zoom, setZoom] = useState(1);
  const [invert, setInvert] = useState(false);
  return (
    <div className="viewer">
      <div className="viewer-stage">
        <div className="viewer-image" style={{ transform: `scale(${zoom})`, filter: invert ? 'invert(1)' : undefined }}>
          <ScanImage render={study.render} label={`LGH · ${study.modality.toUpperCase()} · ${study.date}`} className="scan-large" />
        </div>
        <div className="viewer-tools" role="toolbar" aria-label="Image tools">
          <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.min(3, z + 0.5))} aria-label="Zoom in" disabled={zoom >= 3}>
            <Icon name="zoomIn" />
          </button>
          <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} aria-label="Zoom out" disabled={zoom <= 1}>
            <Icon name="zoomOut" />
          </button>
          <button type="button" className="icon-btn" onClick={() => setInvert((v) => !v)} aria-label="Invert" aria-pressed={invert}>
            <Icon name="contrast" />
          </button>
          <span className="viewer-zoom">{Math.round(zoom * 100)}%</span>
        </div>
      </div>
      <dl className="viewer-facts">
        <div>
          <dt>Study</dt>
          <dd>
            {study.modality} · {study.bodyPart} · {study.images} {study.images === 1 ? 'image' : 'images'}
          </dd>
        </div>
        <div>
          <dt>Date</dt>
          <dd>{formatDate(study.date, 'full')}</dd>
        </div>
        <div>
          <dt>Ordered by</dt>
          <dd>{study.orderedBy}</dd>
        </div>
        <div>
          <dt>Read by</dt>
          <dd>{study.readBy}</dd>
        </div>
        <div className="viewer-impression">
          <dt>Impression</dt>
          <dd>{study.impression}</dd>
        </div>
      </dl>
    </div>
  );
}

export function PatientChart() {
  const { patientId = '' } = useParams();
  const { clinician, tick, refresh } = useProvider();
  const dir = useDirectory();
  const toast = useToast();
  const [scan, setScan] = useState<ImagingStudy | null>(null);
  const [summary, setSummary] = useState<VisitSummary | null>(null);
  const chart = useAsync(
    () =>
      Promise.all([
        provider.getPatient(patientId),
        provider.listAppointments({ patientId }),
        provider.listPreps({ patientId }),
        provider.getRecoveryPlan(patientId),
        provider.listCheckIns({ patientId }),
        provider.listImaging(patientId),
        provider.listReferrals({ patientId }),
        provider.listVisitSummaries(patientId),
      ]),
    [patientId, tick],
  );
  const name = chart.data ? fullName(chart.data[0]) : 'Patient';
  useTitle(name);

  if (chart.error) return <ErrorState error={chart.error} retry={chart.reload} what="this chart" />;
  if (!chart.data) return <Loading label="Loading chart" lines={8} />;

  const [p, appts, preps, plan, checkIns, imaging, referrals, summaries] = chart.data;
  const upcoming = appts.filter((a) => a.status === 'Scheduled' && daysFromToday(a.start) >= 0);
  const mine = upcoming.find((a) => a.clinicianId === clinician.id);
  const prepFor = (id: string) => appts.find((a) => a.id === id);
  const sections = SECTIONS.filter((s) => s.id !== 'checkins' || plan);
  const active = p.medications.filter((m) => m.status !== 'Stopped');
  const stopped = p.medications.filter((m) => m.status === 'Stopped');

  return (
    <>
      <Link className="back-link" to="/provider/patients">
        <Icon name="arrowLeft" />
        All patients
      </Link>

      <header className="chart-head">
        <span className="avatar avatar-lg" aria-hidden="true">
          {initials(name)}
        </span>
        <div className="chart-id">
          <h1>{name}</h1>
          <p className="chart-facts">
            {ageFrom(p.dateOfBirth)} years · {p.sex}
            {p.pronouns ? ` · ${p.pronouns}` : ''} · Born {formatDate(p.dateOfBirth, 'full')} · {p.mrn}
          </p>
          <p className="chart-facts">
            <a href={`tel:${p.phone.replace(/[^\d+]/g, '')}`}>{p.phone}</a> · {p.email} · {p.language}
          </p>
          <div className="chart-tags">
            {p.allergies.length === 0 ? (
              <span className="tag">No known allergies</span>
            ) : (
              p.allergies.map((a) => (
                <span key={a.substance} className={`tag ${a.severity === 'Severe' ? 'tag-critical' : 'tag-attention'}`}>
                  <Icon name="alert" />
                  {a.substance}: {a.reaction.toLowerCase()}
                </span>
              ))
            )}
            {plan && (
              <span className="tag tag-teal">
                <Icon name="activity" />
                {plan.title}, day {1 - daysFromToday(plan.dischargedOn)}
              </span>
            )}
          </div>
        </div>
        <div className="chart-actions">
          <Link className="btn" to={`/provider/messages/new?to=${p.id}`}>
            <Icon name="message" />
            Message
          </Link>
        </div>
      </header>

      <div className="records-layout">
        <SectionNav sections={sections} label={`${name}’s chart`} />

        <div className="records-main">
          <section id="overview" className="panel record-section" aria-labelledby="overview-h">
            <h2 id="overview-h" className="panel-title">
              At a glance
            </h2>
            <p className="chart-summary">{p.summary}</p>
            {p.vitals && (
              <>
                <dl className="vitals">
                  <div>
                    <dt>Blood pressure</dt>
                    <dd>{p.vitals.bloodPressure}</dd>
                  </div>
                  <div>
                    <dt>Heart rate</dt>
                    <dd>
                      {p.vitals.heartRate}
                      <small> bpm</small>
                    </dd>
                  </div>
                  <div>
                    <dt>Temperature</dt>
                    <dd>
                      {p.vitals.temperatureF}
                      <small>°F</small>
                    </dd>
                  </div>
                  <div>
                    <dt>Oxygen</dt>
                    <dd>
                      {p.vitals.oxygen}
                      <small>%</small>
                    </dd>
                  </div>
                  <div>
                    <dt>Weight</dt>
                    <dd>
                      {p.vitals.weightLb}
                      <small> lb</small>
                    </dd>
                  </div>
                </dl>
                <p className="meta">Vitals taken {formatDate(p.vitals.takenOn, 'full')}</p>
              </>
            )}
            <div className="glance-grid">
              <div>
                <h3>Active conditions</h3>
                <ul className="plain">
                  {p.conditions.filter((c) => c.status !== 'Resolved').map((c) => (
                    <li key={c.name}>
                      {c.name} <span className="meta">since {c.since}</span>
                    </li>
                  ))}
                  {p.conditions.every((c) => c.status === 'Resolved') && <li className="muted">None</li>}
                </ul>
              </div>
              <div>
                <h3>Coming up</h3>
                <ul className="plain">
                  {upcoming.length === 0 && <li className="muted">No visits booked</li>}
                  {upcoming.map((a) => (
                    <li key={a.id}>
                      {formatDate(a.start, 'medium')}, {formatTime(a.start)}{' '}
                      <span className="meta">
                        {a.reason}, {dir.clinicianName(a.clinicianId)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section id="prep" className="panel record-section" aria-labelledby="prep-h">
            <h2 id="prep-h" className="panel-title">
              Visit prep
            </h2>
            {preps.length === 0 ? (
              <p className="muted">
                {mine
                  ? `${p.firstName} has not sent visit prep for ${formatDate(mine.start, 'medium')} yet. It opens a week before the visit.`
                  : `${p.firstName} has not sent any visit prep.`}
              </p>
            ) : (
              <div className="prep-history">
                {preps.map((x, i) => {
                  const a = prepFor(x.appointmentId);
                  return (
                    <details key={x.id} className="prep-entry" open={i === 0}>
                      <summary>
                        <span>
                          <strong>For {a ? `${formatDate(a.start, 'medium')}, ${a.reason.toLowerCase()}` : 'a visit'}</strong>
                          <span className="meta">
                            Sent {stamp(x.submittedAt)} · {dir.clinicianName(x.clinicianId)}
                          </span>
                        </span>
                        {x.reviewedAt ? <span className="tag">Read</span> : <span className="tag tag-teal">New</span>}
                      </summary>
                      <div className="prep-entry-body">
                        <SummaryView summary={x.summary} firstName={p.preferredName ?? p.firstName} />
                        {!x.reviewedAt && x.clinicianId === clinician.id && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={async () => {
                              await provider.markPrepReviewed(x.id);
                              toast('Marked as read.');
                              refresh();
                            }}
                          >
                            <Icon name="check" />
                            Mark as read
                          </button>
                        )}
                      </div>
                    </details>
                  );
                })}
              </div>
            )}
          </section>

          {plan && (
            <section id="checkins" className="panel record-section" aria-labelledby="checkins-h">
              <div className="panel-head">
                <div>
                  <h2 id="checkins-h" className="panel-title">
                    Recovery check-ins
                  </h2>
                  <p className="panel-sub">
                    {plan.title}. Home from {plan.fromStay} on {formatDate(plan.dischargedOn, 'full')}.
                  </p>
                </div>
                {checkIns.length > 1 && <PainTrend checkIns={checkIns} />}
              </div>
              {checkIns.length === 0 ? (
                <p className="muted">No check-ins yet.</p>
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
                        <th scope="col">What stood out</th>
                        <th scope="col">
                          <span className="visually-hidden">Review</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {checkIns.map((c) => (
                        <tr key={c.id} className={c.flags.length ? 'is-flagged' : ''}>
                          <td>
                            {formatDate(c.date, 'medium')}
                            <span className="meta"> · day {1 - daysFromToday(plan.dischargedOn) + daysFromToday(c.date)}</span>
                          </td>
                          <td className="num">{c.painScore}</td>
                          <td className="num">{c.temperatureF ? `${c.temperatureF}°` : '–'}</td>
                          <td>
                            {c.flags.length ? (
                              <span className="flag-text">
                                <Icon name="alert" size={16} />
                                {c.flags.join('. ')}
                              </span>
                            ) : (
                              <span className="muted">Nothing flagged</span>
                            )}
                            {c.note && <span className="checkin-note">“{c.note}”</span>}
                          </td>
                          <td>
                            {c.flags.length > 0 &&
                              (c.reviewedAt ? (
                                <span className="tag">Reviewed</span>
                              ) : (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-quiet"
                                  onClick={async () => {
                                    await provider.markCheckInReviewed(c.id);
                                    toast('Check-in marked as reviewed.');
                                    refresh();
                                  }}
                                >
                                  Reviewed
                                </button>
                              ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          <section id="imaging" className="panel record-section" aria-labelledby="imaging-h">
            <h2 id="imaging-h" className="panel-title">
              Imaging and scans
            </h2>
            {imaging.length === 0 ? (
              <p className="muted">No imaging on file.</p>
            ) : (
              <ul className="scan-grid scan-grid-dark">
                {imaging.map((s) => (
                  <li key={s.id}>
                    <button type="button" className="scan-tile" onClick={() => setScan(s)}>
                      <ScanImage render={s.render} />
                      <span className="scan-tile-text">
                        <strong>{s.title}</strong>
                        <span className="meta">
                          {formatDate(s.date, 'full')} · {s.modality}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="medicines" className="panel record-section" aria-labelledby="medicines-h">
            <h2 id="medicines-h" className="panel-title">
              Medicines
            </h2>
            {active.length === 0 ? (
              <p className="muted">No current medicines.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Medicine</th>
                      <th scope="col">How to take it</th>
                      <th scope="col">For</th>
                      <th scope="col">Since</th>
                    </tr>
                  </thead>
                  <tbody>
                    {active.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <strong>{m.name}</strong> {m.dose}
                          {m.status === 'As needed' && <span className="tag tag-teal tag-inline">As needed</span>}
                        </td>
                        <td>{m.instructions}</td>
                        <td>{m.purpose}</td>
                        <td>
                          {formatDate(m.started, 'short')}
                          {m.endsOn && <span className="meta"> to {formatDate(m.endsOn, 'short')}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {stopped.length > 0 && <p className="meta stopped-meds">Stopped: {stopped.map((m) => `${m.name} ${m.dose}`).join(', ')}</p>}
          </section>

          <section id="history" className="panel record-section" aria-labelledby="history-h">
            <h2 id="history-h" className="panel-title">
              Health history
            </h2>
            <div className="history-grid">
              <div>
                <h3>Conditions</h3>
                <ul className="plain">
                  {p.conditions.length === 0 && <li className="muted">None recorded</li>}
                  {p.conditions.map((c) => (
                    <li key={c.name}>
                      {c.name}{' '}
                      <span className="meta">
                        {c.status.toLowerCase()}, since {c.since}
                        {c.note ? `. ${c.note}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Surgeries</h3>
                <ul className="plain">
                  {p.surgeries.length === 0 && <li className="muted">None recorded</li>}
                  {p.surgeries.map((s) => (
                    <li key={s.name + s.date}>
                      {s.name}{' '}
                      <span className="meta">
                        {formatDate(s.date, 'short')} {s.date.slice(0, 4)}, {s.where}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Allergies</h3>
                <ul className="plain">
                  {p.allergies.length === 0 && <li className="muted">No known allergies</li>}
                  {p.allergies.map((a) => (
                    <li key={a.substance}>
                      {a.substance}{' '}
                      <span className="meta">
                        {a.reaction}, {a.severity.toLowerCase()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Immunizations</h3>
                <ul className="plain">
                  {p.immunizations.length === 0 && <li className="muted">None recorded</li>}
                  {p.immunizations.map((m) => (
                    <li key={m.name + m.date}>
                      {m.name} <span className="meta">{formatDate(m.date, 'short')} {m.date.slice(0, 4)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {p.social && p.social.length > 0 && (
                <div>
                  <h3>Daily life</h3>
                  <ul className="plain">
                    {p.social.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          <section id="family" className="panel record-section" aria-labelledby="family-h">
            <h2 id="family-h" className="panel-title">
              Family history
            </h2>
            {p.familyHistory.length === 0 ? (
              <p className="muted">None recorded.</p>
            ) : (
              <ul className="family-list">
                {p.familyHistory.map((f) => (
                  <li key={f.relative + f.condition}>
                    <strong>{f.relative}</strong>
                    <span>
                      {f.condition}
                      {f.note && <span className="meta">. {f.note}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="referrals" className="panel record-section" aria-labelledby="referrals-h">
            <h2 id="referrals-h" className="panel-title">
              Referrals
            </h2>
            {referrals.length === 0 ? (
              <p className="muted">No referrals.</p>
            ) : (
              <ul className="row-list">
                {referrals.map((r) => (
                  <li key={r.id} className="referral-row">
                    <div>
                      <p>
                        <strong>{r.toSpecialty}</strong> · {r.toName}
                      </p>
                      <p className="meta">
                        {r.reason}. From {dir.clinicianName(r.fromClinicianId)}, {formatDate(r.referredOn, 'full')}
                        {r.status === 'Referred' && r.bookBy ? `. Book by ${formatDate(r.bookBy, 'full')}` : ''}
                      </p>
                    </div>
                    <ReferralTag status={r.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="visits" className="panel record-section" aria-labelledby="visits-h">
            <h2 id="visits-h" className="panel-title">
              Past visits
            </h2>
            {summaries.length === 0 ? (
              <Empty icon="file" title="No visit summaries yet." />
            ) : (
              <ul className="row-list">
                {summaries.map((s) => (
                  <li key={s.id}>
                    <button type="button" className="row-btn" onClick={() => setSummary(s)}>
                      <span>
                        <strong>{s.title}</strong>
                        <span className="meta">
                          {formatDate(s.date, 'full')} · {s.kind} · {dir.clinicianName(s.clinicianId)}
                        </span>
                      </span>
                      <Icon name="chevronRight" size={20} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="insurance" className="panel record-section" aria-labelledby="insurance-h">
            <h2 id="insurance-h" className="panel-title">
              Insurance
            </h2>
            {p.insurance.length === 0 ? (
              <p className="muted">No insurance on file.</p>
            ) : (
              <div className="ins-list">
                {p.insurance.map((ins) => (
                  <div key={ins.id} className="ins-item">
                    <InsuranceCard ins={ins} name={`${p.firstName} ${p.lastName}`} />
                    <p className="meta">
                      {ins.primary ? 'Primary' : 'Secondary'} · {ins.cardOnFile ? 'Card on file' : 'No card photo yet'}
                      {ins.copay ? ` · Copay ${ins.copay}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <Dialog open={!!scan} onClose={() => setScan(null)} title={scan?.title ?? ''} wide>
        {scan && <ScanViewer study={scan} />}
      </Dialog>

      <Dialog open={!!summary} onClose={() => setSummary(null)} title={summary?.title ?? ''} wide>
        {summary && <VisitSummaryBody s={summary} />}
      </Dialog>
    </>
  );
}

