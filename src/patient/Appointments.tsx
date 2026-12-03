import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { PageHead } from '../app/AppShell';
import { Icon } from '../components/Icon';
import { ChoiceGroup, Dialog, Empty, ErrorState, Field, Loading, useTitle, useToast } from '../components/ui';
import { SITE } from '../content/site';
import { addDays, dayIso, daysFromToday, formatDate, formatTime, isoDate, parse, relativeDay, startOfToday, whenPhrase } from '../lib/dates';
import { useDirectory } from '../lib/directory';
import { useAsync } from '../lib/useAsync';
import { provider, type Appointment, type OpenSlot, type VisitSummary } from '../providers';
import { DateTile } from './Home';
import { usePatient } from './PatientLayout';

export function Appointments() {
  useTitle('Appointments');
  const { appointments, patient, refresh } = usePatient();
  const dir = useDirectory();
  const toast = useToast();
  const summaries = useAsync(() => provider.listVisitSummaries(patient.id), [patient.id]);
  const [cancelling, setCancelling] = useState<Appointment | null>(null);
  const [busy, setBusy] = useState(false);
  const [openSummary, setOpenSummary] = useState<VisitSummary | null>(null);

  const upcoming = appointments.filter((a) => a.status === 'Scheduled' && daysFromToday(a.start) >= 0).sort((a, b) => a.start.localeCompare(b.start));
  const past = appointments
    .filter((a) => a.status === 'Completed' || (a.status !== 'Scheduled' && a.status !== 'Cancelled') || (a.status === 'Scheduled' && daysFromToday(a.start) < 0))
    .sort((a, b) => b.start.localeCompare(a.start));
  const soon = upcoming.filter((a) => daysFromToday(a.start) <= 3);
  const needsPrep = upcoming.find((a) => !a.prepId && daysFromToday(a.start) <= 7);

  async function confirmCancel() {
    if (!cancelling) return;
    setBusy(true);
    await provider.cancel(cancelling.id);
    setBusy(false);
    toast(`Cancelled your visit ${whenPhrase(cancelling.start)} with ${dir.clinicianName(cancelling.clinicianId)}.`);
    setCancelling(null);
    refresh();
  }

  return (
    <>
      <PageHead
        title="Appointments"
        lede="Book a time that suits you, get reminders in the days before, and see summaries of past visits."
        actions={
          <Link className="btn" to="/app/appointments/book">
            <Icon name="plus" />
            Book a visit
          </Link>
        }
      />

      {(soon.length > 0 || needsPrep) && (
        <div className="reminders">
          {soon.map((a) => (
            <div key={a.id} className="notice">
              <Icon name="bell" />
              <p>
                <strong>Reminder: {relativeDay(a.start).toLowerCase() === 'today' ? 'today' : whenPhrase(a.start)} at {formatTime(a.start)}.</strong> {a.reason} with{' '}
                {dir.clinicianName(a.clinicianId)}, {a.kind === 'Video' ? 'by video' : a.location}. Bring your insurance card and a list of your medicines.
              </p>
            </div>
          ))}
          {needsPrep && (
            <div className="notice notice-attention">
              <Icon name="prep" />
              <p>
                <strong>Your visit with {dir.clinicianName(needsPrep.clinicianId)} is {whenPhrase(needsPrep.start)}.</strong> Tell them how you have been
                before you go. <Link to={`/app/visit-prep/${needsPrep.id}`}>Start visit prep</Link>
              </p>
            </div>
          )}
        </div>
      )}

      <section className="panel" aria-labelledby="up-h">
        <h2 id="up-h" className="panel-title">
          Upcoming
        </h2>
        {upcoming.length === 0 ? (
          <Empty icon="calendar" title="No upcoming visits.">
            <Link to="/app/appointments/book">Book a visit</Link>
          </Empty>
        ) : (
          <ul className="appt-list">
            {upcoming.map((a) => (
              <li key={a.id} className="appt">
                <DateTile iso={a.start} />
                <div className="appt-main">
                  <p className="next-when">
                    {formatDate(a.start, 'long')}, {formatTime(a.start)}
                    <span className="meta"> · {a.minutes} min</span>
                  </p>
                  <p className="next-who">
                    {a.reason} with {dir.clinicianName(a.clinicianId)}
                  </p>
                  <p className="meta appt-where">
                    <Icon name={a.kind === 'Video' ? 'video' : 'pin'} size={16} />
                    {a.kind === 'Video' ? 'Video visit. The link opens here 15 minutes before.' : a.location}
                  </p>
                </div>
                <div className="appt-side">
                  {a.prepId ? (
                    <Link className="tag tag-teal tag-link" to={`/app/visit-prep/${a.id}`}>
                      <Icon name="check" />
                      Visit prep sent
                    </Link>
                  ) : daysFromToday(a.start) <= 7 ? (
                    <Link className="btn btn-sm" to={`/app/visit-prep/${a.id}`}>
                      Start visit prep
                    </Link>
                  ) : (
                    <span className="tag">Visit prep opens {formatDate(dayIso(daysFromToday(a.start) - 7), 'short')}</span>
                  )}
                  <button type="button" className="text-btn text-btn-quiet" onClick={() => setCancelling(a)}>
                    Cancel visit
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel" aria-labelledby="past-h">
        <h2 id="past-h" className="panel-title">
          Past visits
        </h2>
        {past.length === 0 ? (
          <p className="muted">Your past visits and their summaries will be listed here.</p>
        ) : (
          <ul className="appt-list appt-list-past">
            {past.map((a) => {
              const summary = summaries.data?.find((s) => s.appointmentId === a.id || s.id === a.summaryId);
              return (
                <li key={a.id} className="appt">
                  <DateTile iso={a.start} />
                  <div className="appt-main">
                    <p className="next-when">{formatDate(a.start, 'full')}</p>
                    <p className="next-who">
                      {a.reason} with {dir.clinicianName(a.clinicianId)}
                    </p>
                    <p className="meta">{a.status === 'Completed' ? a.location : a.status}</p>
                  </div>
                  <div className="appt-side">
                    {summary && (
                      <button type="button" className="btn btn-sm btn-quiet" onClick={() => setOpenSummary(summary)}>
                        <Icon name="file" />
                        Visit summary
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Dialog open={!!cancelling} onClose={() => setCancelling(null)} title="Cancel this visit?">
        {cancelling && (
          <>
            <p>
              {cancelling.reason} with {dir.clinicianName(cancelling.clinicianId)} on {formatDate(cancelling.start, 'long')} at {formatTime(cancelling.start)}. The time
              goes back on the schedule for someone else.
            </p>
            <div className="dialog-actions">
              <button type="button" className="btn btn-quiet" onClick={() => setCancelling(null)}>
                Keep it
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmCancel} disabled={busy}>
                Cancel visit
              </button>
            </div>
          </>
        )}
      </Dialog>

      <Dialog open={!!openSummary} onClose={() => setOpenSummary(null)} title={openSummary?.title ?? 'Visit summary'} wide>
        {openSummary && <VisitSummaryBody s={openSummary} />}
      </Dialog>
    </>
  );
}

export function VisitSummaryBody({ s }: { s: VisitSummary }) {
  const dir = useDirectory();
  return (
    <div className="visit-summary">
      <p className="meta">
        {s.kind} · {formatDate(s.date, 'full')} · {dir.clinicianName(s.clinicianId)}
      </p>
      <p>{s.summary}</p>
      {s.diagnoses.length > 0 && (
        <>
          <h3>What we found</h3>
          <ul>
            {s.diagnoses.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </>
      )}
      {s.plan.length > 0 && (
        <>
          <h3>The plan</h3>
          <ul>
            {s.plan.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </>
      )}
      {s.vitals && (
        <p className="meta">
          {[
            s.vitals.bloodPressure && `Blood pressure ${s.vitals.bloodPressure}`,
            s.vitals.heartRate && `heart rate ${s.vitals.heartRate}`,
            s.vitals.temperatureF && `${s.vitals.temperatureF}°F`,
            s.vitals.weightLb && `${s.vitals.weightLb} lb`,
          ]
            .filter(Boolean)
            .join(', ')}
        </p>
      )}
    </div>
  );
}

// ---------- Booking ----------

export function BookVisit() {
  useTitle('Book a visit');
  const { patient, refresh } = usePatient();
  const dir = useDirectory();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const referrals = useAsync(() => provider.listReferrals({ patientId: patient.id }), [patient.id]);
  const referral = referrals.data?.find((r) => r.id === params.get('referral'));

  const bookable = dir.clinicians.filter((c) => c.organizationId === patient.organizationId || c.id === patient.primaryClinicianId || c.organizationId === provider.organization.id);
  const [clinicianId, setClinicianId] = useState<string>();
  const chosen = clinicianId ?? referral?.toClinicianId ?? patient.primaryClinicianId ?? bookable[0]?.id;
  const [kind, setKind] = useState<'Any' | 'In person' | 'Video'>('Any');
  const [reason, setReason] = useState<string>();
  const [week, setWeek] = useState(0);
  const [pick, setPick] = useState<OpenSlot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const from = isoDate(addDays(startOfToday(), week * 7));
  const slots = useAsync(() => provider.listOpenSlots(chosen, from, 7), [chosen, from]);
  const days = useMemo(() => {
    const list = (slots.data ?? []).filter((s) => kind === 'Any' || s.kind === kind);
    const map = new Map<string, OpenSlot[]>();
    for (let i = 0; i < 7; i++) {
      const d = isoDate(addDays(parse(from), i));
      const dow = parse(d).getDay();
      if (dow !== 0 && dow !== 6) map.set(d, []);
    }
    for (const s of list) map.get(s.start.slice(0, 10))?.push(s);
    return [...map.entries()];
  }, [slots.data, kind, from]);

  const why = reason ?? (referral ? referral.reason : patient.primaryClinicianId === chosen ? 'Follow-up visit' : '');

  if (referral && !referral.toClinicianId) {
    return (
      <>
        <PageHead eyebrow="Book a referral" title={referral.toName} lede={`${referral.toSpecialty}. ${referral.reason}.`} />
        <section className="panel">
          {referral.phone === SITE.phone ? (
            <p>This sample referral uses the CareLink support number, {referral.phone}.</p>
          ) : (
            <>
              <p>{referral.toName} books by phone. Call them and mention your referral from {dir.clinicianName(referral.fromClinicianId)}.</p>
              {referral.phone && (
                <p style={{ marginTop: 16 }}>
                  <a className="btn" href={`tel:${referral.phone.replace(/[^\d+]/g, '')}`}>
                    <Icon name="phone" />
                    Call {referral.phone}
                  </a>
                </p>
              )}
            </>
          )}
        </section>
      </>
    );
  }

  async function book() {
    if (!pick) return;
    if (!why.trim()) {
      setError('Tell us briefly what the visit is for.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const a = await provider.book({ patientId: patient.id, clinicianId: pick.clinicianId, start: pick.start, minutes: pick.minutes, kind: pick.kind, reason: why.trim(), referralId: referral?.id });
      refresh();
      toast(`Booked: ${formatDate(a.start, 'long')} at ${formatTime(a.start)} with ${dir.clinicianName(a.clinicianId)}.`);
      navigate('/app/appointments');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
      setBusy(false);
      setPick(null);
      slots.reload();
    }
  }

  return (
    <>
      <PageHead
        eyebrow={referral ? `Referral from ${dir.clinicianName(referral.fromClinicianId)}` : 'Appointments'}
        title={referral ? `Book with ${referral.toName}` : 'Book a visit'}
        lede={referral ? `${referral.toSpecialty}: ${referral.reason}.` : 'Pick a doctor and a time. You will get a reminder a few days before.'}
      />
      <div className="book-layout">
        <section className="panel book-options" aria-label="Visit details">
          <Field label="Doctor">
            <select
              className="select"
              value={chosen}
              onChange={(e) => {
                setClinicianId(e.target.value);
                setPick(null);
              }}
            >
              {bookable.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}, {c.specialty.toLowerCase()}
                  {c.id === patient.primaryClinicianId ? ' (your doctor)' : ''}
                </option>
              ))}
            </select>
          </Field>
          <ChoiceGroup legend="Type of visit" options={['Any', 'In person', 'Video'] as const} value={kind} onChange={setKind} />
          <Field label="What is the visit for?" error={error && !why.trim() ? error : undefined}>
            <input className="input" value={why} onChange={(e) => setReason(e.target.value)} placeholder="For example: knee pain, yearly checkup" />
          </Field>
        </section>

        <section className="panel book-times" aria-labelledby="times-h">
          <div className="panel-head">
            <h2 id="times-h" className="panel-title">
              Open times
            </h2>
            <div className="week-nav">
              <button type="button" className="icon-btn" onClick={() => setWeek((w) => Math.max(0, w - 1))} disabled={week === 0} aria-label="Earlier week">
                <Icon name="chevronLeft" />
              </button>
              <span className="tabular">
                {formatDate(from, 'short')} to {formatDate(isoDate(addDays(parse(from), 6)), 'short')}
              </span>
              <button type="button" className="icon-btn" onClick={() => setWeek((w) => Math.min(5, w + 1))} disabled={week === 5} aria-label="Later week">
                <Icon name="chevronRight" />
              </button>
            </div>
          </div>
          {slots.error ? (
            <ErrorState error={slots.error} retry={slots.reload} what="open times" />
          ) : slots.loading && !slots.data ? (
            <Loading lines={6} />
          ) : (
            <div className="slot-days">
              {days.map(([d, list]) => (
                <div key={d} className="slot-day">
                  <p className="slot-day-head">
                    <strong>{formatDate(d, 'weekday')}</strong> {formatDate(d, 'short')}
                  </p>
                  {list.length === 0 ? (
                    <p className="meta">No open times</p>
                  ) : (
                    <ul>
                      {list.map((s) => (
                        <li key={s.start}>
                          <button
                            type="button"
                            className={`slot ${pick?.start === s.start ? 'is-picked' : ''}`}
                            aria-pressed={pick?.start === s.start}
                            onClick={() => setPick(s)}
                          >
                            {formatTime(s.start)}
                            {s.kind === 'Video' && <Icon name="video" size={16} label="Video" />}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className={`book-bar ${pick ? 'is-on' : ''}`} aria-live="polite">
        {pick ? (
          <>
            <p>
              <strong>
                {formatDate(pick.start, 'long')} at {formatTime(pick.start)}
              </strong>
              <span>
                {' '}
                with {dir.clinicianName(pick.clinicianId)}, {pick.kind === 'Video' ? 'by video' : 'in person'}
              </span>
            </p>
            {error && <p className="field-error">{error}</p>}
            <button type="button" className="btn" onClick={book} disabled={busy}>
              {busy && <span className="spinner" aria-hidden="true" />}
              Book this time
            </button>
          </>
        ) : (
          <p className="muted">Pick a time to book it.</p>
        )}
      </div>
    </>
  );
}
