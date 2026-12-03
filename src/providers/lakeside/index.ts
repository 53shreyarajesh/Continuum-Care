// The demo care provider: Lakeside General Hospital, with fictional data.
// State lives in localStorage so changes (bookings, messages, visit prep,
// check-ins) persist in this browser. "Reset demo data" in Settings puts it back.

import { SITE } from '../../content/site';
import { addDays, dayAt, dayIso, daysFromToday, formatDate, formatTime, isoDate, isoDateTime, parse, startOfToday } from '../../lib/dates';
import type {
  Appointment,
  CareProvider,
  CheckIn,
  ImagingStudy,
  MessageThread,
  Notification,
  OpenSlot,
  Patient,
  PatientDocument,
  RecoveryPlan,
  Referral,
  Session,
  SignUpDetails,
  VisitPrep,
  VisitPrepAnswers,
  VisitSummary,
} from '../types';
import { CLINICIANS, LAKESIDE, LOCATIONS, ORGANIZATIONS, clinicianName } from './directory';
import { PATIENTS, ROSA_ID } from './patients';
import { CHECKIN_QUESTIONS, buildCheckIns, buildDocuments, buildImaging, buildRecoveryPlans, buildReferrals, buildSummaries, buildThreads, flagCheckIn } from './records';
import { buildSchedule } from './schedule';

const STORE_KEY = 'carelink.lakeside-demo.v2';
const DEMO_PASSWORD = 'lakeside-demo';
const DEMO_ACCOUNTS = [
  { role: 'patient', userId: ROSA_ID, label: 'Rosa Delgado, patient' },
  { role: 'provider', userId: 'c-okafor', label: 'Dr. Imani Okafor, internal medicine' },
] as const;

interface Account {
  email: string;
  role: 'patient' | 'provider';
  userId: string;
  passwordHash?: string; // absent for the built-in demo accounts
}

interface State {
  seededOn: string;
  contactVersion?: 1;
  patients: Patient[];
  appointments: Appointment[];
  preps: VisitPrep[];
  drafts: Record<string, Partial<VisitPrepAnswers>>;
  summaries: VisitSummary[];
  referrals: Referral[];
  documents: PatientDocument[];
  imaging: ImagingStudy[];
  threads: MessageThread[];
  plans: RecoveryPlan[];
  checkIns: CheckIn[];
  steps: Record<string, string[]>;
  accounts: Account[];
}

function seed(): State {
  const { appointments, preps } = buildSchedule();
  return {
    seededOn: isoDate(startOfToday()),
    contactVersion: 1,
    patients: structuredClone(PATIENTS),
    appointments,
    preps,
    drafts: {},
    summaries: buildSummaries(appointments),
    referrals: buildReferrals(appointments),
    documents: buildDocuments(),
    imaging: buildImaging(),
    threads: buildThreads(),
    plans: buildRecoveryPlans(appointments),
    checkIns: buildCheckIns(),
    steps: { [`${ROSA_ID}|${dayIso(0)}`]: ['st-levo'] },
    accounts: DEMO_ACCOUNTS.map(({ role, userId }) => ({ email: SITE.email, role, userId })),
  };
}

function updateDemoContacts(saved: State) {
  const oldPhone = /^\(269\) 555-01\d{2}$/;
  for (const account of saved.accounts) {
    if (!account.passwordHash) account.email = SITE.email;
  }
  for (const patient of saved.patients) {
    const sample = PATIENTS.find((p) => p.id === patient.id);
    if (!sample) continue;
    const oldEmail = `${sample.firstName}.${sample.lastName}`.toLowerCase().replace(/[^a-z.]/g, '') + '@example.com';
    if (patient.email === oldEmail) patient.email = sample.email;
    if (oldPhone.test(patient.phone)) patient.phone = sample.phone;
    if (oldPhone.test(patient.emergencyContact.phone)) patient.emergencyContact.phone = sample.emergencyContact.phone;
    const { line1, state, zip } = patient.address;
    if (line1 === sample.address.line1 && state === 'MI' && /^49(?:106|116|127)$/.test(zip)) {
      patient.address = { ...sample.address };
    }
    patient.surgeries = patient.surgeries.map((surgery) => ({
      ...surgery,
      where: sample.surgeries.find((s) => s.name === surgery.name)?.where ?? surgery.where,
    }));
  }
  for (const referral of saved.referrals) {
    if (referral.phone && oldPhone.test(referral.phone)) referral.phone = SITE.phone;
  }
  for (const thread of saved.threads) {
    for (const message of thread.messages) {
      if (message.from === 'staff' && /^Hi Owen, the referral is in\. You can call Rehabilitation at \(269\) 555-0158 to pick a time\.$/.test(message.body)) {
        message.body = `Hi Owen, the referral is in. The demo contact for Rehabilitation is ${SITE.phone}.`;
      }
    }
  }
  saved.contactVersion = 1;
}

let state: State | null = null;

function load(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      // Re-seed a stale demo so dates stay around "today". Accounts created
      // during the demo are kept.
      if (daysFromToday(parsed.seededOn) > -2) {
        state = parsed;
        if (!parsed.contactVersion) {
          updateDemoContacts(parsed);
          save();
        }
        return state;
      }
      const fresh = seed();
      fresh.accounts = [...fresh.accounts, ...parsed.accounts.filter((a) => a.passwordHash)];
      fresh.patients.push(...parsed.patients.filter((p) => p.id.startsWith('p-new-')));
      state = fresh;
      save();
      return state;
    }
  } catch {
    // Corrupt or unavailable storage: start over.
  }
  state = seed();
  save();
  return state;
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the demo still works for this tab.
  }
}

/** Simulated network latency, so loading states are real. */
const wait = <T,>(value: T, ms = 140 + Math.random() * 160): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

async function hash(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`carelink:${text}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function sessionFor(account: Account, s: State): Session {
  if (account.role === 'provider') {
    const c = CLINICIANS.find((x) => x.id === account.userId)!;
    return { role: 'provider', userId: c.id, displayName: c.name, email: account.email };
  }
  const p = s.patients.find((x) => x.id === account.userId)!;
  return { role: 'patient', userId: p.id, displayName: `${p.preferredName ?? p.firstName} ${p.lastName}`, email: account.email };
}

function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

// Open times: weekdays 8:00 to 16:30. About half the free slots are offered,
// chosen the same way every time for a given clinician and day.
function openSlotsFor(clinicianId: string, fromIso: string, days: number, booked: Appointment[]): OpenSlot[] {
  const slots: OpenSlot[] = [];
  const start = parse(fromIso);
  const taken = new Set(booked.filter((a) => a.clinicianId === clinicianId && a.status !== 'Cancelled').map((a) => a.start));
  const now = Date.now();
  for (let d = 0; d < days; d++) {
    const day = addDays(start, d);
    if (day.getDay() === 0 || day.getDay() === 6) continue;
    for (let mins = 8 * 60; mins <= 16 * 60 + 30; mins += 30) {
      const at = new Date(day);
      at.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
      if (at.getTime() < now + 2 * 3_600_000) continue;
      const iso = isoDateTime(at);
      if (taken.has(iso)) continue;
      const key = [...`${clinicianId}${iso}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
      if (key % 5 < 2) slots.push({ clinicianId, start: iso, minutes: 30, kind: key % 7 === 0 ? 'Video' : 'In person' });
    }
  }
  return slots;
}

export const lakesideProvider: CareProvider = {
  id: 'lakeside-demo',
  organization: LAKESIDE,

  listOrganizations: () => wait(ORGANIZATIONS),
  listClinicians: (organizationId) => wait(organizationId ? CLINICIANS.filter((c) => c.organizationId === organizationId) : CLINICIANS),
  getClinician: (id) => wait(CLINICIANS.find((c) => c.id === id)),

  demoAccounts: () => DEMO_ACCOUNTS.map(({ role, label }) => ({ role, email: SITE.email, password: DEMO_PASSWORD, label })),

  async signIn(role, email, password) {
    const s = load();
    const loginEmail = email.trim().toLowerCase();
    const accounts = s.accounts.filter((a) => a.email.toLowerCase() === loginEmail && a.role === role);
    const registered = accounts.find((a) => a.passwordHash);
    const account = registered && registered.passwordHash === await hash(password)
      ? registered
      : accounts.find((a) => !a.passwordHash && password === DEMO_PASSWORD);
    await wait(null, 350);
    if (!account) throw new Error('That email and password do not match an account. Check them and try again.');
    return sessionFor(account, s);
  },

  async signUp(d: SignUpDetails) {
    const s = load();
    if (s.accounts.some((a) => a.email.toLowerCase() === d.email.trim().toLowerCase())) {
      await wait(null, 300);
      throw new Error('There is already an account with that email. Try logging in instead.');
    }
    const id = newId('p-new');
    const patient: Patient = {
      id,
      mrn: `LGH-01${String(Math.floor(Math.random() * 99999)).padStart(5, '0')}`,
      firstName: d.firstName.trim(),
      lastName: d.lastName.trim(),
      dateOfBirth: d.dateOfBirth,
      sex: 'Prefer not to say',
      email: d.email.trim(),
      phone: d.phone.trim(),
      address: { line1: '', city: '', state: '', zip: '' },
      language: 'English',
      emergencyContact: { name: '', relationship: '', phone: '' },
      organizationId: d.organizationId,
      primaryClinicianId: d.primaryClinicianId || 'c-okafor',
      allergies: [],
      conditions: [],
      surgeries: [],
      familyHistory: [],
      immunizations: [],
      medications: [],
      insurance: [],
      summary: 'New CareLink account.',
    };
    s.patients.push(patient);
    s.accounts.push({ email: d.email.trim(), role: 'patient', userId: id, passwordHash: await hash(d.password) });
    s.threads.push({
      id: newId('t'),
      patientId: id,
      clinicianId: patient.primaryClinicianId,
      subject: 'Welcome to CareLink',
      messages: [
        {
          id: newId('msg'),
          from: 'staff',
          authorName: `Patient Services, ${LAKESIDE.shortName}`,
          sentAt: isoDateTime(new Date()),
          body: `Hi ${patient.firstName}, your CareLink account is connected to ${LAKESIDE.name}. You can book a visit under Appointments, and a few days before it we will ask how you are feeling so your doctor can read it ahead of time.`,
          readByPatient: false,
          readByClinician: true,
        },
      ],
    });
    save();
    return wait(sessionFor(s.accounts[s.accounts.length - 1], s), 400);
  },

  async getPatient(id) {
    const p = load().patients.find((x) => x.id === id);
    if (!p) throw new Error('Patient not found');
    return wait(p);
  },

  async updatePatient(id, changes) {
    const s = load();
    const p = s.patients.find((x) => x.id === id)!;
    Object.assign(p, changes);
    save();
    return wait(p);
  },

  listPatientsForClinician(clinicianId, query) {
    const s = load();
    const seen = new Set(s.appointments.filter((a) => a.clinicianId === clinicianId).map((a) => a.patientId));
    let list = s.patients.filter((p) => p.primaryClinicianId === clinicianId || seen.has(p.id));
    const q = query?.trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        [p.firstName, p.lastName, p.preferredName, p.mrn, p.summary, p.dateOfBirth, ...p.conditions.map((c) => c.name)]
          .filter(Boolean)
          .some((v) => v!.toLowerCase().includes(q)),
      );
    }
    return wait(list.sort((a, b) => a.lastName.localeCompare(b.lastName)), 120);
  },

  listAppointments({ patientId, clinicianId, from, to }) {
    const list = load()
      .appointments.filter((a) => (!patientId || a.patientId === patientId) && (!clinicianId || a.clinicianId === clinicianId))
      .filter((a) => (!from || a.start.slice(0, 10) >= from) && (!to || a.start.slice(0, 10) <= to))
      .sort((a, b) => a.start.localeCompare(b.start));
    return wait(list);
  },

  listOpenSlots(clinicianId, from, days) {
    return wait(openSlotsFor(clinicianId, from, days, load().appointments), 260);
  },

  async book(r) {
    const s = load();
    if (s.appointments.some((a) => a.clinicianId === r.clinicianId && a.start === r.start && a.status !== 'Cancelled')) {
      await wait(null, 300);
      throw new Error('Someone just took that time. Please pick another.');
    }
    const a: Appointment = {
      id: newId('a'),
      patientId: r.patientId,
      clinicianId: r.clinicianId,
      organizationId: CLINICIANS.find((c) => c.id === r.clinicianId)?.organizationId ?? LAKESIDE.id,
      start: r.start,
      minutes: r.minutes,
      kind: r.kind,
      reason: r.reason,
      location: r.kind === 'Video' ? 'Video visit' : LOCATIONS[r.clinicianId] ?? LAKESIDE.name,
      status: 'Scheduled',
    };
    s.appointments.push(a);
    if (r.referralId) {
      const ref = s.referrals.find((x) => x.id === r.referralId);
      if (ref) Object.assign(ref, { status: 'Booked', appointmentId: a.id });
    }
    save();
    return wait(a, 450);
  },

  async cancel(id) {
    const s = load();
    const a = s.appointments.find((x) => x.id === id);
    if (a) a.status = 'Cancelled';
    for (const ref of s.referrals) if (ref.appointmentId === id) Object.assign(ref, { status: 'Referred', appointmentId: undefined });
    save();
    await wait(null);
  },

  getPrepDraft: (appointmentId) => wait(load().drafts[appointmentId], 80),

  async savePrepDraft(appointmentId, answers) {
    load().drafts[appointmentId] = answers;
    save();
  },

  async submitPrep(appointmentId, answers, summary) {
    const s = load();
    const a = s.appointments.find((x) => x.id === appointmentId)!;
    const prep: VisitPrep = {
      id: newId('prep'),
      appointmentId,
      patientId: a.patientId,
      clinicianId: a.clinicianId,
      submittedAt: isoDateTime(new Date()),
      answers,
      summary,
    };
    s.preps = s.preps.filter((p) => p.appointmentId !== appointmentId);
    s.preps.push(prep);
    a.prepId = prep.id;
    delete s.drafts[appointmentId];
    save();
    return wait(prep, 600);
  },

  listPreps({ patientId, clinicianId }) {
    const list = load().preps.filter((p) => (!patientId || p.patientId === patientId) && (!clinicianId || p.clinicianId === clinicianId));
    return wait(list.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)));
  },

  async markPrepReviewed(id) {
    const p = load().preps.find((x) => x.id === id);
    if (p && !p.reviewedAt) p.reviewedAt = isoDateTime(new Date());
    save();
  },

  listVisitSummaries: (patientId) => wait(load().summaries.filter((v) => v.patientId === patientId).sort((a, b) => b.date.localeCompare(a.date))),

  listReferrals({ patientId, fromClinicianId }) {
    return wait(load().referrals.filter((r) => (!patientId || r.patientId === patientId) && (!fromClinicianId || r.fromClinicianId === fromClinicianId)));
  },

  listDocuments: (patientId) => wait(load().documents.filter((d) => d.patientId === patientId).sort((a, b) => b.addedOn.localeCompare(a.addedOn))),

  async addDocument(doc) {
    const s = load();
    const d: PatientDocument = { ...doc, id: newId('d'), addedOn: dayIso(0) };
    s.documents.push(d);
    save();
    return wait(d, 500);
  },

  async removeDocument(id) {
    const s = load();
    s.documents = s.documents.filter((d) => d.id !== id);
    save();
    await wait(null);
  },

  listImaging: (patientId) => wait(load().imaging.filter((i) => i.patientId === patientId).sort((a, b) => b.date.localeCompare(a.date))),

  async updateInsurance(patientId, insurance) {
    const s = load();
    const p = s.patients.find((x) => x.id === patientId)!;
    const i = p.insurance.findIndex((x) => x.id === insurance.id);
    if (i >= 0) p.insurance[i] = insurance;
    else p.insurance.push(insurance);
    save();
    return wait(p, 400);
  },

  getRecoveryPlan: (patientId) => wait(load().plans.find((p) => p.patientId === patientId)),
  checkInQuestions: (planId) => CHECKIN_QUESTIONS[planId] ?? [],

  listCheckIns({ patientId, clinicianId, flaggedOnly }) {
    const s = load();
    const mine = clinicianId ? new Set(s.patients.filter((p) => p.primaryClinicianId === clinicianId).map((p) => p.id)) : null;
    const list = s.checkIns
      .filter((c) => (!patientId || c.patientId === patientId) && (!mine || mine.has(c.patientId)) && (!flaggedOnly || c.flags.length > 0))
      .sort((a, b) => b.at.localeCompare(a.at));
    return wait(list);
  },

  async submitCheckIn(input) {
    const s = load();
    const plan = s.plans.find((p) => p.patientId === input.patientId);
    const last = s.checkIns.filter((c) => c.patientId === input.patientId).sort((a, b) => b.at.localeCompare(a.at))[0];
    const flags = plan ? flagCheckIn(plan.id, input.painScore, input.temperatureF, input.answers, last?.painScore) : [];
    s.checkIns = s.checkIns.filter((c) => !(c.patientId === input.patientId && c.date === input.date));
    const c: CheckIn = { ...input, id: newId('ci'), at: isoDateTime(new Date()), flags };
    s.checkIns.push(c);
    save();
    return wait(c, 450);
  },

  async markCheckInReviewed(id) {
    const c = load().checkIns.find((x) => x.id === id);
    if (c) c.reviewedAt = isoDateTime(new Date());
    save();
  },

  getCompletedSteps: (patientId, date) => wait(load().steps[`${patientId}|${date}`] ?? [], 60),

  async setStepDone(patientId, date, stepId, done) {
    const s = load();
    const key = `${patientId}|${date}`;
    const set = new Set(s.steps[key] ?? []);
    if (done) set.add(stepId);
    else set.delete(stepId);
    s.steps[key] = [...set];
    save();
  },

  listThreads({ patientId, clinicianId }) {
    const list = load().threads.filter((t) => (!patientId || t.patientId === patientId) && (!clinicianId || t.clinicianId === clinicianId));
    const last = (t: MessageThread) => t.messages[t.messages.length - 1]?.sentAt ?? '';
    return wait(list.sort((a, b) => last(b).localeCompare(last(a))));
  },

  async sendMessage(threadId, from, body) {
    const s = load();
    const t = s.threads.find((x) => x.id === threadId)!;
    const p = s.patients.find((x) => x.id === t.patientId)!;
    t.messages.push({
      id: newId('msg'),
      from,
      authorName: from === 'patient' ? `${p.firstName} ${p.lastName}` : clinicianName(t.clinicianId),
      sentAt: isoDateTime(new Date()),
      body: body.trim(),
      readByPatient: from === 'patient',
      readByClinician: from !== 'patient',
    });
    save();
    return wait(t, 300);
  },

  async startThread(patientId, clinicianId, subject, body, from) {
    const s = load();
    const t: MessageThread = { id: newId('t'), patientId, clinicianId, subject: subject.trim(), messages: [] };
    s.threads.push(t);
    save();
    return this.sendMessage(t.id, from, body);
  },

  async markThreadRead(threadId, reader) {
    const t = load().threads.find((x) => x.id === threadId);
    if (!t) return;
    for (const m of t.messages) {
      if (reader === 'patient') m.readByPatient = true;
      else m.readByClinician = true;
    }
    save();
  },

  async listNotifications(patientId) {
    const s = load();
    const out: Notification[] = [];
    const upcoming = s.appointments.filter((a) => a.patientId === patientId && a.status === 'Scheduled' && daysFromToday(a.start) >= 0);
    for (const a of upcoming) {
      const days = daysFromToday(a.start);
      const who = clinicianName(a.clinicianId);
      if (days <= 3) {
        out.push({ id: `n-rem-${a.id}`, kind: 'Reminder', at: dayAt(Math.max(-1, days - 3), '08:00'), title: `${days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : formatDate(a.start, 'long')} at ${formatTime(a.start)}`, body: `${a.reason} with ${who}. ${a.kind === 'Video' ? 'Join from Appointments.' : a.location + '.'}`, href: '/app/appointments' });
      }
      if (days <= 7 && !a.prepId) {
        out.push({ id: `n-prep-${a.id}`, kind: 'Visit prep', at: dayAt(Math.max(-1, days - 7), '09:00'), title: 'Tell your care team how you feel', body: `Fill in My Visit Prep before your visit with ${who} on ${formatDate(a.start, 'long')}. It takes about 5 minutes.`, href: `/app/visit-prep/${a.id}` });
      }
    }
    for (const t of s.threads.filter((x) => x.patientId === patientId)) {
      const unread = t.messages.filter((m) => !m.readByPatient);
      if (unread.length) out.push({ id: `n-msg-${t.id}`, kind: 'Message', at: unread[unread.length - 1].sentAt, title: `New message from ${unread[unread.length - 1].authorName.split(',')[0]}`, body: t.subject, href: `/app/messages/${t.id}` });
    }
    for (const r of s.referrals.filter((x) => x.patientId === patientId && x.status === 'Referred')) {
      out.push({ id: `n-ref-${r.id}`, kind: 'Referral', at: dayAt(-1, '12:00'), title: `Book your ${r.toSpecialty.toLowerCase()} referral`, body: `${clinicianName(r.fromClinicianId)} referred you to ${r.toName}.`, href: '/app/records#referrals' });
    }
    const plan = s.plans.find((p) => p.patientId === patientId);
    if (plan && !s.checkIns.some((c) => c.patientId === patientId && c.date === dayIso(0))) {
      out.push({ id: `n-rec-${dayIso(0)}`, kind: 'Recovery', at: dayAt(0, '07:00'), title: 'Today’s recovery check-in', body: 'Two minutes: pain, temperature and how your cuts look.', href: '/app/recovery' });
    }
    return wait(out.sort((a, b) => b.at.localeCompare(a.at)), 100);
  },

  async reset() {
    const accounts = load().accounts.filter((a) => a.passwordHash);
    const patients = load().patients.filter((p) => p.id.startsWith('p-new-'));
    state = seed();
    state.accounts.push(...accounts);
    state.patients.push(...patients);
    save();
  },
};
