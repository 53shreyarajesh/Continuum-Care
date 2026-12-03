import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { provider, type Clinician, type Organization } from '../providers';

// Clinicians and organizations change rarely, so the portals load them once
// and look names up synchronously.

interface Directory {
  clinicians: Clinician[];
  organizations: Organization[];
  clinician: (id: string | undefined) => Clinician | undefined;
  clinicianName: (id: string | undefined) => string;
  organization: (id: string | undefined) => Organization | undefined;
}

const DirectoryContext = createContext<Directory | null>(null);

export function DirectoryProvider({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const [dir, setDir] = useState<Directory | null>(null);
  useEffect(() => {
    Promise.all([provider.listClinicians(), provider.listOrganizations()]).then(([clinicians, organizations]) =>
      setDir({
        clinicians,
        organizations,
        clinician: (id) => clinicians.find((c) => c.id === id),
        clinicianName: (id) => clinicians.find((c) => c.id === id)?.name ?? 'Your care team',
        organization: (id) => organizations.find((o) => o.id === id),
      }),
    );
  }, []);
  if (!dir) return fallback;
  return <DirectoryContext.Provider value={dir}>{children}</DirectoryContext.Provider>;
}

export function useDirectory(): Directory {
  const d = useContext(DirectoryContext);
  if (!d) throw new Error('useDirectory must be used inside DirectoryProvider');
  return d;
}
