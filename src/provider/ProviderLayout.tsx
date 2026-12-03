import { createContext, useContext, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { AppShell } from '../app/AppShell';
import { Loading } from '../components/ui';
import { useSession } from '../lib/auth';
import { useDirectory } from '../lib/directory';
import { useAsync } from '../lib/useAsync';
import { provider, type Clinician, type Patient } from '../providers';

interface ProviderData {
  clinician: Clinician;
  patients: Patient[];
  patientName: (id: string) => string;
  /** Reload the patient list and the badges after a change. */
  refresh: () => void;
  tick: number;
}

const ProviderContext = createContext<ProviderData | null>(null);

export function useProvider(): ProviderData {
  const ctx = useContext(ProviderContext);
  if (!ctx) throw new Error('useProvider must be used inside ProviderLayout');
  return ctx;
}

export const fullName = (p: Patient) => `${p.preferredName ?? p.firstName} ${p.lastName}`;

export function ProviderLayout() {
  const session = useSession();
  const dir = useDirectory();
  const { pathname } = useLocation();
  const [tick, setTick] = useState(0);
  const patients = useAsync(() => provider.listPatientsForClinician(session.userId), [session.userId, tick]);
  const threads = useAsync(() => provider.listThreads({ clinicianId: session.userId }), [session.userId, pathname, tick]);
  const preps = useAsync(() => provider.listPreps({ clinicianId: session.userId }), [session.userId, pathname, tick]);
  const clinician = dir.clinician(session.userId);

  const value = useMemo<ProviderData | null>(() => {
    if (!clinician || !patients.data) return null;
    const byId = new Map(patients.data.map((p) => [p.id, p]));
    return {
      clinician,
      patients: patients.data,
      patientName: (id) => (byId.get(id) ? fullName(byId.get(id)!) : 'Patient'),
      refresh: () => setTick((t) => t + 1),
      tick,
    };
  }, [clinician, patients.data, tick]);

  if (!value) {
    return (
      <div className="app-boot">
        <Loading label="Loading your patients" lines={4} />
      </div>
    );
  }

  const unread = (threads.data ?? []).filter((t) => t.messages.some((m) => !m.readByClinician)).length;
  const toRead = (preps.data ?? []).filter((p) => !p.reviewedAt).length;
  const org = dir.organization(value.clinician.organizationId) ?? provider.organization;

  return (
    <ProviderContext.Provider value={value}>
      <AppShell
        variant="provider"
        home="/provider"
        subtitle={`${value.clinician.specialty}, ${org.shortName}`}
        nav={[
          { to: '/provider', label: 'Home', short: 'Today', icon: 'home', end: true, badge: toRead },
          { to: '/provider/patients', label: 'My Records', short: 'Patients', icon: 'users' },
          { to: '/provider/appointments', label: 'Appointments', short: 'Calendar', icon: 'calendar' },
          { to: '/provider/messages', label: 'Messages', short: 'Messages', icon: 'message', badge: unread },
        ]}
        menu={[
          { to: '/provider/patients', label: 'Patient list', icon: 'users' },
          { to: '/contact', label: 'CareLink support', icon: 'phone' },
        ]}
      />
    </ProviderContext.Provider>
  );
}
