import { config } from '../config';
import { lakesideProvider } from './lakeside';
import type { CareProvider, Organization } from './types';

// Register provider adapters here. To connect a real hospital, add an adapter
// that implements CareProvider (for example, one that calls a FHIR API) and set
// VITE_CARE_PROVIDER to its id.
const adapters: Record<string, CareProvider> = {
  [lakesideProvider.id]: lakesideProvider,
};

export const provider: CareProvider = adapters[config.careProvider] ?? lakesideProvider;

// The demo lists CareLink support, which cannot provide clinical care.
export function careTeamPhone(organization: Organization): string | undefined {
  return provider === lakesideProvider ? undefined : organization.phone;
}

export type * from './types';
