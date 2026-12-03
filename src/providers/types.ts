// The contract between CareLink's screens and a care provider's systems.
//
// Every screen talks to a CareProvider and nothing else. The demo provider
// (./lakeside) implements it with fictional data for Lakeside General Hospital.
// A real integration (for example a FHIR API at a hospital) implements the same
// interface and is selected with the VITE_CARE_PROVIDER setting in src/config.ts.

export type ISODate = string; // "2026-12-08"
export type ISODateTime = string; // "2026-12-08T09:40:00"

export type Role = 'patient' | 'provider';

export interface Organization {
  id: string;
  name: string;
  shortName: string;
  kind: 'hospital' | 'clinic';
  address: Address;
  phone: string;
  parentId?: string;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
}

export interface Clinician {
  id: string;
  name: string; // "Dr. Imani Okafor"
  credentials: string; // "MD"
  specialty: string;
  department: string;
  organizationId: string;
  pronouns?: string;
}

export interface Session {
  role: Role;
  userId: string; // patient id or clinician id
  displayName: string;
  email: string;
}

export interface SignUpDetails {
  firstName: string;
  lastName: string;
  dateOfBirth: ISODate;
  email: string;
  phone: string;
  password: string;
  organizationId: string;
  primaryClinicianId?: string;
  memberId?: string;
}

export interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  dateOfBirth: ISODate;
  sex: 'Female' | 'Male' | 'Intersex' | 'Prefer not to say';
  pronouns?: string;
  email: string;
  phone: string;
  address: Address;
  language: string;
  emergencyContact: { name: string; relationship: string; phone: string };
  organizationId: string;
  primaryClinicianId: string;
  allergies: Allergy[];
  conditions: Condition[];
  surgeries: Surgery[];
  familyHistory: FamilyHistoryItem[];
  immunizations: Immunization[];
  medications: Medication[];
  insurance: Insurance[];
  vitals?: Vitals;
  social?: string[];
  summary: string; // one line for the provider list
}

export interface Allergy {
  substance: string;
  reaction: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
}

export interface Condition {
  name: string;
  since: string; // "2019" or "March 2024"
  status: 'Active' | 'Managed' | 'Resolved';
  note?: string;
}

export interface Surgery {
  name: string;
  date: ISODate;
  where: string;
}

export interface FamilyHistoryItem {
  relative: string;
  condition: string;
  note?: string;
}

export interface Immunization {
  name: string;
  date: ISODate;
}

export interface Medication {
  id: string;
  name: string; // "Lisinopril"
  dose: string; // "10 mg tablet"
  instructions: string; // "1 tablet by mouth every morning"
  purpose: string;
  prescriberId?: string;
  started: ISODate;
  status: 'Active' | 'Stopped' | 'As needed';
  endsOn?: ISODate;
}

export interface Insurance {
  id: string;
  carrier: string;
  plan: string;
  memberId: string;
  groupNumber: string;
  subscriber: string;
  relationship: 'Self' | 'Spouse' | 'Parent' | 'Other';
  rxBin?: string;
  copay?: string;
  primary: boolean;
  cardOnFile: boolean;
}

export interface Vitals {
  takenOn: ISODate;
  bloodPressure: string;
  heartRate: number;
  temperatureF: number;
  weightLb: number;
  heightIn: number;
  oxygen: number;
}

export type AppointmentStatus = 'Scheduled' | 'Checked in' | 'Completed' | 'Cancelled' | 'No-show';

export interface Appointment {
  id: string;
  patientId: string;
  clinicianId: string;
  organizationId: string;
  start: ISODateTime;
  minutes: number;
  kind: 'In person' | 'Video';
  reason: string;
  location: string; // "Internal Medicine, 3rd floor, Suite 310"
  status: AppointmentStatus;
  prepId?: string; // the submitted visit prep, if any
  summaryId?: string; // the visit summary, after the visit
}

export interface OpenSlot {
  clinicianId: string;
  start: ISODateTime;
  minutes: number;
  kind: 'In person' | 'Video';
}

export interface BookingRequest {
  patientId: string;
  clinicianId: string;
  start: ISODateTime;
  minutes: number;
  kind: 'In person' | 'Video';
  reason: string;
  referralId?: string;
}

// ---------- My Visit Prep ----------

export type YesNo = 'yes' | 'no';

export interface VisitPrepAnswers {
  overall?: 'Much better' | 'A bit better' | 'About the same' | 'A bit worse' | 'Much worse';
  symptoms: Record<string, YesNo>;
  pain: Record<string, number>; // area -> 0..10
  followUps: Record<string, string | string[]>; // question id -> answer
  medications: { medicationId: string; taking: 'Yes' | 'Sometimes' | 'Stopped'; note?: string }[];
  newMedications: string;
  sideEffects: string;
  hesitantTopics: string[];
  hesitantNote: string;
  ownWords: string;
}

export interface VisitPrep {
  id: string;
  appointmentId: string;
  patientId: string;
  clinicianId: string;
  submittedAt: ISODateTime;
  answers: VisitPrepAnswers;
  summary: PrepSummary;
  reviewedAt?: ISODateTime;
}

export interface PrepSummary {
  attention: string[]; // things that need the clinician's eye first
  symptoms: string[];
  pain: { area: string; score: number }[];
  details: string[];
  medications: string[];
  topics: string[];
  ownWords: string;
  overall?: string;
}

// ---------- Records ----------

export interface VisitSummary {
  id: string;
  appointmentId?: string;
  patientId: string;
  clinicianId: string;
  date: ISODate;
  title: string; // "Follow-up after hospital stay"
  kind: 'Office visit' | 'Hospital stay' | 'Emergency visit' | 'Video visit' | 'Procedure';
  summary: string;
  diagnoses: string[];
  plan: string[];
  vitals?: Partial<Vitals>;
}

export type ReferralStatus = 'Referred' | 'Booked' | 'Completed';

export interface Referral {
  id: string;
  patientId: string;
  fromClinicianId: string;
  toSpecialty: string;
  toClinicianId?: string;
  toName: string; // where they are referred: clinician or service
  toOrganization: string;
  reason: string;
  referredOn: ISODate;
  status: ReferralStatus;
  appointmentId?: string;
  bookBy?: ISODate;
  phone?: string;
}

export interface PatientDocument {
  id: string;
  patientId: string;
  name: string;
  category: 'Medical history' | 'Insurance' | 'Lab result' | 'Discharge papers' | 'Other';
  addedOn: ISODate;
  addedBy: 'You' | string;
  sizeKb: number;
  mime: string;
  previewDataUrl?: string;
}

export type ScanModality = 'X-ray' | 'CT' | 'MRI' | 'Dental' | 'Ultrasound' | 'Report';

export interface ImagingStudy {
  id: string;
  patientId: string;
  modality: ScanModality;
  bodyPart: string;
  title: string; // "Chest X-ray, 2 views"
  date: ISODate;
  orderedBy: string;
  readBy: string;
  impression: string;
  render: ScanRender;
  images: number;
}

export type ScanRender =
  | 'chest-xray'
  | 'knee-xray'
  | 'hand-xray'
  | 'dental-pano'
  | 'ct-abdomen'
  | 'ct-head'
  | 'mri-knee'
  | 'ultrasound'
  | 'report';

// ---------- Recovery ----------

export interface RecoveryPlan {
  id: string;
  patientId: string;
  title: string; // "Recovering from appendix surgery"
  dischargedOn: ISODate;
  fromStay: string; // "Lakeside General Hospital, 3 days"
  clinicianId: string;
  phases: RecoveryPhase[];
  daily: RecoveryStep[];
  warningSigns: { text: string; urgent: boolean }[];
  followUpAppointmentId?: string;
}

export interface RecoveryPhase {
  label: string; // "Days 1 to 7"
  fromDay: number;
  toDay: number;
  goals: string[];
}

export interface RecoveryStep {
  id: string;
  time: 'Morning' | 'Midday' | 'Evening' | 'Any time';
  text: string;
  detail?: string;
  untilDay?: number; // stop showing after this day of recovery
}

export interface CheckIn {
  id: string;
  patientId: string;
  date: ISODate;
  at: ISODateTime;
  painScore: number;
  temperatureF?: number;
  answers: Record<string, YesNo>;
  note?: string;
  flags: string[]; // anything that looked off; empty means nothing flagged
  reviewedAt?: ISODateTime;
}

export interface CheckInQuestion {
  id: string;
  text: string;
  flagWhen: YesNo;
  flagText: string;
}

// ---------- Messages ----------

export interface MessageThread {
  id: string;
  patientId: string;
  clinicianId: string;
  subject: string;
  messages: Message[];
}

export interface Message {
  id: string;
  from: 'patient' | 'clinician' | 'staff';
  authorName: string;
  sentAt: ISODateTime;
  body: string;
  readByPatient: boolean;
  readByClinician: boolean;
}

export interface Notification {
  id: string;
  at: ISODateTime;
  title: string;
  body: string;
  href: string;
  kind: 'Reminder' | 'Visit prep' | 'Message' | 'Referral' | 'Recovery';
}

// ---------- The provider interface ----------

export interface CareProvider {
  readonly id: string;
  readonly organization: Organization;

  // Directory
  listOrganizations(): Promise<Organization[]>;
  listClinicians(organizationId?: string): Promise<Clinician[]>;
  getClinician(id: string): Promise<Clinician | undefined>;

  // Accounts
  signIn(role: Role, email: string, password: string): Promise<Session>;
  signUp(details: SignUpDetails): Promise<Session>;
  demoAccounts(): { role: Role; email: string; password: string; label: string }[];

  // Patients
  getPatient(id: string): Promise<Patient>;
  updatePatient(id: string, changes: Partial<Pick<Patient, 'phone' | 'email' | 'address' | 'preferredName' | 'emergencyContact'>>): Promise<Patient>;
  listPatientsForClinician(clinicianId: string, query?: string): Promise<Patient[]>;

  // Appointments
  listAppointments(filter: { patientId?: string; clinicianId?: string; from?: ISODate; to?: ISODate }): Promise<Appointment[]>;
  listOpenSlots(clinicianId: string, from: ISODate, days: number): Promise<OpenSlot[]>;
  book(request: BookingRequest): Promise<Appointment>;
  cancel(appointmentId: string): Promise<void>;

  // My Visit Prep
  getPrepDraft(appointmentId: string): Promise<Partial<VisitPrepAnswers> | undefined>;
  savePrepDraft(appointmentId: string, answers: Partial<VisitPrepAnswers>): Promise<void>;
  submitPrep(appointmentId: string, answers: VisitPrepAnswers, summary: PrepSummary): Promise<VisitPrep>;
  listPreps(filter: { patientId?: string; clinicianId?: string }): Promise<VisitPrep[]>;
  markPrepReviewed(prepId: string): Promise<void>;

  // Records
  listVisitSummaries(patientId: string): Promise<VisitSummary[]>;
  listReferrals(filter: { patientId?: string; fromClinicianId?: string }): Promise<Referral[]>;
  listDocuments(patientId: string): Promise<PatientDocument[]>;
  addDocument(doc: Omit<PatientDocument, 'id' | 'addedOn'>): Promise<PatientDocument>;
  removeDocument(id: string): Promise<void>;
  listImaging(patientId: string): Promise<ImagingStudy[]>;
  updateInsurance(patientId: string, insurance: Insurance): Promise<Patient>;

  // Recovery
  getRecoveryPlan(patientId: string): Promise<RecoveryPlan | undefined>;
  checkInQuestions(planId: string): CheckInQuestion[];
  listCheckIns(filter: { patientId?: string; clinicianId?: string; flaggedOnly?: boolean }): Promise<CheckIn[]>;
  submitCheckIn(checkIn: Omit<CheckIn, 'id' | 'at' | 'flags'>): Promise<CheckIn>;
  markCheckInReviewed(id: string): Promise<void>;
  getCompletedSteps(patientId: string, date: ISODate): Promise<string[]>;
  setStepDone(patientId: string, date: ISODate, stepId: string, done: boolean): Promise<void>;

  // Messages
  listThreads(filter: { patientId?: string; clinicianId?: string }): Promise<MessageThread[]>;
  sendMessage(threadId: string, from: Message['from'], body: string): Promise<MessageThread>;
  startThread(patientId: string, clinicianId: string, subject: string, body: string, from: Message['from']): Promise<MessageThread>;
  markThreadRead(threadId: string, reader: 'patient' | 'clinician'): Promise<void>;

  // Notifications
  listNotifications(patientId: string): Promise<Notification[]>;

  // Demo only: put the fictional data back the way it started.
  reset?(): Promise<void>;
}
