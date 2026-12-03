import type { Clinician, Organization } from '../types';

// Fictional organizations and clinicians. Phone numbers use the 555-01xx range,
// which is reserved for fiction.

export const LAKESIDE: Organization = {
  id: 'org-lakeside',
  name: 'Lakeside General Hospital',
  shortName: 'Lakeside General',
  kind: 'hospital',
  address: { line1: '2200 Harbor View Road', city: 'Lakeside', state: 'MI', zip: '49116' },
  phone: '(269) 555-0140',
};

export const ORGANIZATIONS: Organization[] = [
  LAKESIDE,
  {
    id: 'org-northside',
    name: 'Lakeside Northside Clinic',
    shortName: 'Northside Clinic',
    kind: 'clinic',
    parentId: LAKESIDE.id,
    address: { line1: '815 Maple Ridge Avenue', city: 'Lakeside', state: 'MI', zip: '49116' },
    phone: '(269) 555-0167',
  },
  {
    id: 'org-harbor',
    name: 'Harbor Point Family Health',
    shortName: 'Harbor Point',
    kind: 'clinic',
    parentId: LAKESIDE.id,
    address: { line1: '41 Dune Street', city: 'Stevensville', state: 'MI', zip: '49127' },
    phone: '(269) 555-0183',
  },
];

export const CLINICIANS: Clinician[] = [
  { id: 'c-okafor', name: 'Dr. Imani Okafor', credentials: 'MD', specialty: 'Internal medicine', department: 'Internal Medicine', organizationId: LAKESIDE.id, pronouns: 'she/her' },
  { id: 'c-reyes', name: 'Dr. Daniel Reyes', credentials: 'MD, FACS', specialty: 'General surgery', department: 'General Surgery', organizationId: LAKESIDE.id, pronouns: 'he/him' },
  { id: 'c-raman', name: 'Dr. Priya Raman', credentials: 'MD', specialty: 'Cardiology', department: 'Heart and Vascular Center', organizationId: LAKESIDE.id, pronouns: 'she/her' },
  { id: 'c-lindqvist', name: 'Dr. Thomas Lindqvist', credentials: 'DO', specialty: 'Orthopedics', department: 'Orthopedics and Sports Medicine', organizationId: LAKESIDE.id, pronouns: 'he/him' },
  { id: 'c-whitfield', name: 'Dr. Grace Whitfield', credentials: 'MD', specialty: 'Gastroenterology', department: 'Digestive Health', organizationId: LAKESIDE.id, pronouns: 'she/her' },
  { id: 'c-kim', name: 'Dr. Hannah Kim', credentials: 'MD', specialty: 'Pulmonology', department: 'Lung and Breathing Clinic', organizationId: LAKESIDE.id, pronouns: 'she/her' },
  { id: 'c-bell', name: 'Dr. Marcus Bell', credentials: 'MD', specialty: 'Neurology', department: 'Neurology', organizationId: LAKESIDE.id, pronouns: 'he/him' },
  { id: 'c-osei', name: 'Dr. Samuel Osei', credentials: 'DDS', specialty: 'Dentistry', department: 'Dental Clinic', organizationId: 'org-northside', pronouns: 'he/him' },
  { id: 'c-nguyen', name: 'Dr. Linh Nguyen', credentials: 'MD', specialty: 'Family medicine', department: 'Family Medicine', organizationId: 'org-northside', pronouns: 'she/her' },
  { id: 'c-alvarez', name: 'Dr. Ruth Alvarez', credentials: 'MD', specialty: 'Family medicine', department: 'Family Medicine', organizationId: 'org-harbor', pronouns: 'she/her' },
  { id: 'c-adeyemi', name: 'Tolu Adeyemi', credentials: 'PT, DPT', specialty: 'Physical therapy', department: 'Rehabilitation', organizationId: LAKESIDE.id, pronouns: 'he/him' },
  { id: 'c-brooks', name: 'Nadia Brooks', credentials: 'RD', specialty: 'Nutrition', department: 'Nutrition Services', organizationId: LAKESIDE.id, pronouns: 'she/her' },
];

export const RADIOLOGISTS = ['Dr. Ellen Harper, Radiology', 'Dr. Victor Chu, Radiology'];

export const LOCATIONS: Record<string, string> = {
  'c-okafor': 'Internal Medicine, 3rd floor, Suite 310',
  'c-reyes': 'General Surgery Clinic, 2nd floor, Suite 240',
  'c-raman': 'Heart and Vascular Center, 4th floor',
  'c-lindqvist': 'Orthopedics, Building B, 1st floor',
  'c-whitfield': 'Digestive Health, 2nd floor, Suite 210',
  'c-kim': 'Lung and Breathing Clinic, 4th floor',
  'c-bell': 'Neurology, 5th floor, Suite 520',
  'c-osei': 'Northside Clinic, Dental, Room 4',
  'c-nguyen': 'Northside Clinic, Family Medicine',
  'c-alvarez': 'Harbor Point Family Health, Exam rooms 1 to 6',
  'c-adeyemi': 'Rehabilitation, Building B, lower level',
  'c-brooks': 'Nutrition Services, 1st floor, Room 118',
};

export function clinicianName(id: string): string {
  return CLINICIANS.find((c) => c.id === id)?.name ?? 'Your care team';
}
