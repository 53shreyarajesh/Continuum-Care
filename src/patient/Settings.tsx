import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { PageHead } from '../app/AppShell';
import { Icon } from '../components/Icon';
import { Dialog, Field, useTitle, useToast } from '../components/ui';
import { useAuth } from '../lib/auth';
import { formatDate } from '../lib/dates';
import { useDirectory } from '../lib/directory';
import { provider } from '../providers';
import { usePatient } from './PatientLayout';

const PREFS_KEY = 'carelink.notification-prefs';
const PREFS = [
  { id: 'reminders', label: 'Visit reminders', hint: '3 days and 1 day before each visit' },
  { id: 'prep', label: 'Visit prep reminders', hint: 'A week before each visit' },
  { id: 'messages', label: 'New messages from your care team', hint: 'As soon as they arrive' },
  { id: 'recovery', label: 'Daily recovery check-in', hint: 'Each evening at 7 pm while you have a recovery plan' },
];

export function Settings() {
  useTitle('Settings');
  const { patient, refresh } = usePatient();
  const dir = useDirectory();
  const toast = useToast();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [v, setV] = useState({
    preferredName: patient.preferredName ?? '',
    email: patient.email,
    phone: patient.phone,
    line1: patient.address.line1,
    city: patient.address.city,
    state: patient.address.state,
    zip: patient.address.zip,
    ecName: patient.emergencyContact.name,
    ecRel: patient.emergencyContact.relationship,
    ecPhone: patient.emergencyContact.phone,
  });
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() => JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{"reminders":true,"prep":true,"messages":true,"recovery":true}'));
  const [channel, setChannel] = useState(() => localStorage.getItem(`${PREFS_KEY}.channel`) ?? 'Text message');
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const org = dir.organization(patient.organizationId);
  const doctor = dir.clinician(patient.primaryClinicianId);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    await provider.updatePatient(patient.id, {
      preferredName: v.preferredName.trim() || undefined,
      email: v.email.trim(),
      phone: v.phone.trim(),
      address: { line1: v.line1, city: v.city, state: v.state, zip: v.zip },
      emergencyContact: { name: v.ecName, relationship: v.ecRel, phone: v.ecPhone },
    });
    setBusy(false);
    refresh();
    toast('Your details are saved.');
  }

  function togglePref(id: string, on: boolean) {
    const next = { ...prefs, [id]: on };
    setPrefs(next);
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  }

  return (
    <>
      <PageHead title="Settings" lede="Your contact details, how we reach you, and your connection to your care provider." />
      <div className="settings">
        <section className="panel" aria-labelledby="profile-h">
          <h2 id="profile-h" className="panel-title">
            Your details
          </h2>
          <p className="panel-lede">
            {patient.firstName} {patient.lastName}, born {formatDate(patient.dateOfBirth, 'full')}. To change your legal name or date of birth, call{' '}
            {org?.phone ?? provider.organization.phone}.
          </p>
          <form className="settings-form" onSubmit={save}>
            <div className="form-row">
              <Field label="Name you like to be called" hint="Optional">
                <input className="input" value={v.preferredName} onChange={set('preferredName')} />
              </Field>
              <Field label="Mobile phone">
                <input className="input" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} />
              </Field>
            </div>
            <Field label="Email">
              <input className="input" type="email" autoComplete="email" value={v.email} onChange={set('email')} />
            </Field>
            <Field label="Street address">
              <input className="input" autoComplete="street-address" value={v.line1} onChange={set('line1')} />
            </Field>
            <div className="form-row form-row-3">
              <Field label="City">
                <input className="input" autoComplete="address-level2" value={v.city} onChange={set('city')} />
              </Field>
              <Field label="State">
                <input className="input" autoComplete="address-level1" value={v.state} onChange={set('state')} />
              </Field>
              <Field label="Zip code">
                <input className="input" autoComplete="postal-code" inputMode="numeric" value={v.zip} onChange={set('zip')} />
              </Field>
            </div>
            <fieldset className="settings-fieldset">
              <legend>Emergency contact</legend>
              <div className="form-row form-row-3">
                <Field label="Name">
                  <input className="input" value={v.ecName} onChange={set('ecName')} />
                </Field>
                <Field label="Relationship">
                  <input className="input" value={v.ecRel} onChange={set('ecRel')} />
                </Field>
                <Field label="Phone">
                  <input className="input" type="tel" value={v.ecPhone} onChange={set('ecPhone')} />
                </Field>
              </div>
            </fieldset>
            <div>
              <button className="btn" type="submit" disabled={busy}>
                {busy && <span className="spinner" aria-hidden="true" />}
                Save changes
              </button>
            </div>
          </form>
        </section>

        <div className="settings-side">
          <section className="panel" aria-labelledby="conn-h">
            <h2 id="conn-h" className="panel-title">
              Connected to
            </h2>
            <div className="connection">
              <span className="connection-mark" aria-hidden="true">
                <Icon name="checkCircle" />
              </span>
              <div>
                <p>
                  <strong>{org?.name}</strong>
                </p>
                <p className="meta">
                  {org?.address.line1}, {org?.address.city}, {org?.address.state} {org?.address.zip}
                </p>
                {doctor && <p className="meta">Your doctor: {doctor.name}, {doctor.specialty.toLowerCase()}</p>}
                <p className="meta">Medical record number {patient.mrn}</p>
              </div>
            </div>
          </section>

          <section className="panel" aria-labelledby="notif-h">
            <h2 id="notif-h" className="panel-title">
              Reminders and alerts
            </h2>
            <div className="pref-list">
              {PREFS.map((p) => (
                <label key={p.id} className="check pref">
                  <input type="checkbox" checked={!!prefs[p.id]} onChange={(e) => togglePref(p.id, e.target.checked)} />
                  <span>
                    <strong>{p.label}</strong>
                    <span className="meta">{p.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <Field label="How should we reach you?">
              <select
                className="select"
                value={channel}
                onChange={(e) => {
                  setChannel(e.target.value);
                  localStorage.setItem(`${PREFS_KEY}.channel`, e.target.value);
                }}
              >
                <option>Text message</option>
                <option>Email</option>
                <option>Only in CareLink</option>
              </select>
            </Field>
          </section>

          <section className="panel" aria-labelledby="demo-h">
            <h2 id="demo-h" className="panel-title">
              Demo data
            </h2>
            <p className="panel-lede">Put every patient, visit and message back the way the demo started. Accounts you created stay.</p>
            <button type="button" className="btn btn-sm btn-danger" onClick={() => setConfirmReset(true)}>
              <Icon name="refresh" />
              Reset demo data
            </button>
          </section>

          <button
            type="button"
            className="btn btn-quiet btn-block"
            onClick={() => {
              signOut();
              navigate('/', { replace: true });
            }}
          >
            <Icon name="logout" />
            Sign out
          </button>
        </div>
      </div>

      <Dialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset the demo data?">
        <p>Bookings, messages, visit prep and check-ins made during the demo will be removed.</p>
        <div className="dialog-actions">
          <button type="button" className="btn btn-quiet" onClick={() => setConfirmReset(false)}>
            Keep my changes
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={async () => {
              await provider.reset?.();
              setConfirmReset(false);
              refresh();
              toast('Demo data reset.');
            }}
          >
            Reset demo data
          </button>
        </div>
      </Dialog>
    </>
  );
}
