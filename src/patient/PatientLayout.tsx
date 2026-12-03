import { createContext, useContext, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AppShell, usePopover } from '../app/AppShell';
import { CareAssistant } from '../assistant/CareAssistant';
import { Icon, type IconName } from '../components/Icon';
import { Loading } from '../components/ui';
import { useSession } from '../lib/auth';
import { daysFromToday, formatDate, formatTime, stamp } from '../lib/dates';
import { useDirectory } from '../lib/directory';
import { useAsync } from '../lib/useAsync';
import { careTeamPhone, provider, type Appointment, type Notification, type Patient } from '../providers';

interface PatientData {
  patient: Patient;
  appointments: Appointment[];
  /** Ask the layout to reload the patient, appointments and badges. */
  refresh: () => void;
}

const PatientContext = createContext<PatientData | null>(null);

export function usePatient(): PatientData {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error('usePatient must be used inside PatientLayout');
  return ctx;
}

const SEEN_KEY = 'carelink.seen-notifications';
const KIND_ICON: Record<Notification['kind'], IconName> = {
  Reminder: 'calendar',
  'Visit prep': 'prep',
  Message: 'message',
  Referral: 'referral',
  Recovery: 'activity',
};

function Notifications({ items }: { items: Notification[] }) {
  const { open, setOpen, ref } = usePopover();
  const [seen, setSeen] = useState<string[]>(() => JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? '[]'));
  const unseen = items.filter((n) => !seen.includes(n.id)).length;

  function toggle() {
    if (!open) {
      const ids = items.map((n) => n.id);
      setSeen(ids);
      sessionStorage.setItem(SEEN_KEY, JSON.stringify(ids));
    }
    setOpen(!open);
  }

  return (
    <div className="popover-wrap" ref={ref}>
      <button type="button" className="icon-btn bell" aria-expanded={open} aria-haspopup="true" onClick={toggle}>
        <Icon name="bell" />
        {unseen > 0 && <span className="bell-count">{unseen}</span>}
        <span className="visually-hidden">Notifications{unseen ? `, ${unseen} new` : ''}</span>
      </button>
      {open && (
        <div className="popover notif-pop">
          <h2 className="notif-title">Notifications</h2>
          {items.length === 0 ? (
            <p className="notif-empty">You are all caught up. Visit reminders, visit prep and new messages will show up here.</p>
          ) : (
            <ul>
              {items.map((n) => (
                <li key={n.id}>
                  <Link to={n.href} onClick={() => setOpen(false)}>
                    <span className="notif-icon">
                      <Icon name={KIND_ICON[n.kind]} size={20} />
                    </span>
                    <span>
                      <strong>{n.title}</strong>
                      <span className="notif-body">{n.body}</span>
                      <span className="meta">
                        {n.kind} · {stamp(n.at)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function PatientLayout() {
  const session = useSession();
  const dir = useDirectory();
  const { pathname } = useLocation();
  const [tick, setTick] = useState(0);
  const patient = useAsync(() => provider.getPatient(session.userId), [session.userId, tick]);
  const appointments = useAsync(() => provider.listAppointments({ patientId: session.userId }), [session.userId, tick]);
  const threads = useAsync(() => provider.listThreads({ patientId: session.userId }), [session.userId, pathname, tick]);
  const notifications = useAsync(() => provider.listNotifications(session.userId), [session.userId, pathname, tick]);

  const unread = (threads.data ?? []).filter((t) => t.messages.some((m) => !m.readByPatient)).length;
  const prepDue = (appointments.data ?? []).filter((a) => a.status === 'Scheduled' && !a.prepId && daysFromToday(a.start) >= 0 && daysFromToday(a.start) <= 7).length;

  const value = useMemo<PatientData | null>(
    () => (patient.data && appointments.data ? { patient: patient.data, appointments: appointments.data, refresh: () => setTick((t) => t + 1) } : null),
    [patient.data, appointments.data],
  );

  const next = value?.appointments
    .filter((a) => a.status === 'Scheduled' && daysFromToday(a.start) >= 0)
    .sort((a, b) => a.start.localeCompare(b.start))
    .find((a) => a.clinicianId === value.patient.primaryClinicianId) ?? value?.appointments.find((a) => a.status === 'Scheduled' && daysFromToday(a.start) >= 0);
  const org = dir.organization(value?.patient.organizationId) ?? provider.organization;

  if (!value) {
    return (
      <div className="app-boot">
        <Loading label="Loading your account" lines={4} />
      </div>
    );
  }

  return (
    <PatientContext.Provider value={value}>
      <AppShell
        variant="patient"
        home="/app"
        subtitle={`Patient at ${org.shortName}`}
        nav={[
          { to: '/app', label: 'Home', short: 'Home', icon: 'home', end: true },
          { to: '/app/visit-prep', label: 'My Visit Prep', short: 'Visit prep', icon: 'prep', badge: prepDue },
          { to: '/app/appointments', label: 'Appointments', short: 'Visits', icon: 'calendar' },
          { to: '/app/records', label: 'My Records', short: 'Records', icon: 'records' },
          { to: '/app/messages', label: 'Messages', short: 'Messages', icon: 'message', badge: unread },
        ]}
        actions={<Notifications items={notifications.data ?? []} />}
        menu={[
          { to: '/app/settings', label: 'Settings', icon: 'settings' },
          { to: '/app/recovery', label: 'My recovery plan', icon: 'activity' },
          { to: '/contact', label: 'Contact CareLink', icon: 'phone' },
        ]}
        floating={
          <CareAssistant
            context={{
              firstName: value.patient.preferredName ?? value.patient.firstName,
              hospital: org.name,
              hospitalPhone: careTeamPhone(org),
              nextVisit: next
                ? { who: dir.clinicianName(next.clinicianId), when: `on ${formatDate(next.start, 'long')} at ${formatTime(next.start)}`, prepHref: `/app/visit-prep/${next.id}` }
                : undefined,
            }}
          />
        }
      />
    </PatientContext.Provider>
  );
}
