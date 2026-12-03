// One place to choose which systems CareLink talks to. Each value can be set
// with an environment variable in .env.local (see .env.example).

export const isGitHubPages = import.meta.env.MODE === 'github-pages';

export const config = {
  /** Which care provider adapter to use. See src/providers/index.ts. */
  careProvider: import.meta.env.VITE_CARE_PROVIDER ?? 'lakeside-demo',
  /** Which places service powers the location finder. See src/places/index.ts. */
  placesProvider: import.meta.env.VITE_PLACES_PROVIDER ?? 'sample',
  /** Server route for the Care Assistant. Falls back to built-in replies. */
  assistantEndpoint: isGitHubPages ? null : '/api/assistant',
} as const;
