// Location finder for the Contact page.
//
// The "sample" provider answers from built-in sample listings around the
// fictional Lakeside General Hospital. A real places or maps service (for
// example Google Places or OpenStreetMap Nominatim plus Overpass) implements the
// same PlacesProvider interface and is selected with VITE_PLACES_PROVIDER.

import { config } from '../config';
import { SAMPLE_PLACES, ZIP_CENTERS, type SamplePlace } from './samples';

export type PlaceCategory = 'pharmacy' | 'hospital' | 'doctor';

export interface PlaceQuery {
  zip: string;
  category: PlaceCategory;
  specialty?: string;
}

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  specialty?: string;
  address: string;
  phone: string;
  hours: string;
  distanceMiles: number;
}

export interface PlacesResult {
  places: Place[];
  /** Plain-language note about where the results came from. */
  note?: string;
}

export interface PlacesProvider {
  id: string;
  specialties: string[];
  search(query: PlaceQuery): Promise<PlacesResult>;
}

function miles(a: [number, number], b: [number, number]) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

const sampleProvider: PlacesProvider = {
  id: 'sample',
  specialties: [...new Set(SAMPLE_PLACES.filter((p) => p.specialty).map((p) => p.specialty!))].sort(),
  async search({ zip, category, specialty }) {
    await new Promise((r) => setTimeout(r, 350));
    const known = ZIP_CENTERS[zip];
    // Unknown zip codes still get sample results, measured from Lakeside, and
    // the note says so plainly.
    const center = known?.center ?? ZIP_CENTERS['49116'].center;
    const matches = SAMPLE_PLACES.filter((p: SamplePlace) => p.category === category && (!specialty || p.specialty === specialty));
    const places = matches
      .map(({ at, ...p }) => ({ ...p, distanceMiles: Math.round(miles(center, at) * 10) / 10 }))
      .sort((a, b) => a.distanceMiles - b.distanceMiles)
      .slice(0, 8);
    const note = known
      ? `Sample listings near ${known.name}. A live map service will replace these.`
      : `We only have sample listings for the Lakeside area in this demo, so these distances are measured from Lakeside, MI 49116.`;
    return { places, note };
  },
};

const providers: Record<string, PlacesProvider> = { [sampleProvider.id]: sampleProvider };

export const places: PlacesProvider = providers[config.placesProvider] ?? sampleProvider;
