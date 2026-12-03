import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PageHead } from '../app/AppShell';
import { Icon } from '../components/Icon';
import { Dialog, ErrorState, Loading, useTitle } from '../components/ui';
import { addDays, formatDate, formatTime, isoDate, parse, startOfToday } from '../lib/dates';
import { useAsync } from '../lib/useAsync';
import { provider, type Appointment } from '../providers';
import { SummaryView } from '../visitPrep/SummaryView';
import { PrepTag } from './Home';
import { useProvider } from './ProviderLayout';

const START = 8 * 60;
const END = 17 * 60;
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
const hourLabel = (h: number) => (h === 12 ? '12 pm' : h > 12 ? `${h - 12} pm` : `${h} am`);

function mondayOf(d: Date) {
  const day = d.getDay();
  return addDays(d, day === 0 ? -6 : 1 - day);
}

export function Calendar() {
  useTitle('Appointments');
  const { clinician, patientName, tick } = useProvider();
  const [params, setParams] = useSearchParams();
  const week = Number(params.get('week') ?? 0) || 0;
  const [open, setOpen] = useState<Appointment | null>(null);
  const monday = addDays(mondayOf(startOfToday()), week * 7);
  const days = [0, 1, 2, 3, 4].map((i) => addDays(monday, i));
  const from = isoDate(days[0]);
  const to = isoDate(days[4]);
  const data = useAsync(
    () => Promise.all([provider.listAppointments({ clinicianId: clinician.id, from, to }), provider.listPreps({ clinicianId: clinician.id })]),
    [clinician.id, from, tick],
  );
  const todayIso = isoDate(startOfToday());
  const go = (w: number) => setParams(w ? { week: String(w) } : {}, { replace: true });

  // On phones the week is a list: start it at today, not Monday.
  const loaded = !!data.data;
  useEffect(() => {
    if (!loaded || week !== 0 || !window.matchMedia('(max-width: 1023px)').matches) return;
    const t = setTimeout(() => {
      const el = document.querySelector('.cal-day.is-today');
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80 });
    }, 50);
    return () => clearTimeout(t);
  }, [loaded, week]);

  const [appts = [], preps = []] = data.data ?? [];
  const visits = appts.filter((a) => a.status !== 'Cancelled');
  const prepByAppt = new Map(preps.map((p) => [p.appointmentId, p]));
  const withPrep = visits.filter((a) => prepByAppt.has(a.id)).length;
  const openPrep = open ? prepByAppt.get(open.id) : undefined;

  return (
    <>
      <PageHead
        title="Appointments"
        lede={
          data.data
            ? `${visits.length} visits this week. ${withPrep} came with visit prep.`
            : 'Your week at a glance: who is booked, and who sent visit prep.'
        }
        actions={
          <div className="week-nav week-nav-lg">
            <button type="button" className="icon-btn" onClick={() => go(week - 1)} aria-label="Previous week">
              <Icon name="chevronLeft" />
            </button>
            <span aria-live="polite">
              {formatDate(from, 'short')} to {formatDate(to, 'short')}
            </span>
            <button type="button" className="icon-btn" onClick={() => go(week + 1)} aria-label="Next week">
              <Icon name="chevronRight" />
            </button>
            {week !== 0 && (
              <button type="button" className="btn btn-sm btn-quiet" onClick={() => go(0)}>
                This week
              </button>
            )}
          </div>
        }
      />

      <ul className="cal-key" aria-label="Key">
        <li>
          <i className="cal-swatch cal-swatch-prep" /> Visit prep in
        </li>
        <li>
          <i className="cal-swatch" /> No prep yet
        </li>
        <li>
          <Icon name="video" size={16} /> Video visit
        </li>
      </ul>

      {data.error ? (
        <ErrorState error={data.error} retry={data.reload} what="your calendar" />
      ) : !data.data ? (
        <Loading lines={8} />
      ) : (
        <div className="cal" style={{ '--hours': HOURS.length } as CSSProperties}>
          <div className="cal-gutter" aria-hidden="true">
            {HOURS.map((h) => (
              <span key={h}>{hourLabel(h)}</span>
            ))}
          </div>
          {days.map((d) => {
            const iso = isoDate(d);
            const list = visits.filter((a) => a.start.startsWith(iso));
            return (
              <section key={iso} className={`cal-day ${iso === todayIso ? 'is-today' : ''}`} aria-label={formatDate(iso, 'long')}>
                <h2 className="cal-day-head">
                  <span>{formatDate(iso, 'weekday')}</span>
                  <strong>{formatDate(iso, 'dayNum')}</strong>
                  <span className="meta cal-day-count">{list.length} visits</span>
                </h2>
                <ol className="cal-slots">
                  {list.map((a) => {
                    const start = parse(a.start);
                    const mins = start.getHours() * 60 + start.getMinutes();
                    const prep = prepByAppt.get(a.id);
                    const past = a.status === 'Completed' || a.status === 'No-show';
                    return (
                      <li
                        key={a.id}
                        style={
                          {
                            '--top': `${((Math.max(mins, START) - START) / (END - START)) * 100}%`,
                            '--h': `${(a.minutes / (END - START)) * 100}%`,
                          } as CSSProperties
                        }
                      >
                        <button type="button" className={`cal-visit ${prep ? 'has-prep' : ''} ${past ? 'is-past' : ''}`} onClick={() => setOpen(a)}>
                          <span className="cal-time">{formatTime(a.start)}</span>
                          <span className="cal-name">
                            {patientName(a.patientId)}
                            {a.kind === 'Video' && <Icon name="video" size={14} label="Video visit" />}
                          </span>
                          <span className="cal-reason">{a.reason}</span>
                          {prep && <span className="visually-hidden">, visit prep in</span>}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      )}

      <Dialog open={!!open} onClose={() => setOpen(null)} title={open ? patientName(open.patientId) : ''} wide={!!openPrep}>
        {open && (
          <div className="cal-detail">
            <p className="cal-detail-when">
              {formatDate(open.start, 'long')}, {formatTime(open.start)} · {open.minutes} min
            </p>
            <p>
              {open.reason}. {open.kind === 'Video' ? 'Video visit' : open.location}.
            </p>
            <p>
              <PrepTag prep={openPrep} /> {open.status !== 'Scheduled' && <span className="tag">{open.status}</span>}
            </p>
            {openPrep && <SummaryView summary={openPrep.summary} firstName={patientName(open.patientId).split(' ')[0]} />}
            <div className="dialog-actions">
              <Link className="btn" to={`/provider/patients/${open.patientId}`}>
                Open chart
              </Link>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
