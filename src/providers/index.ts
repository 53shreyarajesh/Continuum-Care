import { config } from '../config';
import { lakesideProvider } from './lakeside';
import type { CareProvider } from './types';

// Register provider adapters here. To connect a real hospital, add an adapter
// that implements CareProvider (for example, one that calls a FHIR API) and set
// VITE_CARE_PROVIDER to its id.
const adapters: Record<string, CareProvider> = {
  [lakesideProvider.id]: lakesideProvider,
};

export const provider: CareProvider = adapters[config.careProvider] ?? lakesideProvider;
export type * from './types';
