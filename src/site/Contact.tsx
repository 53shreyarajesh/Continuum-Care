import { useEffect, useState, type FormEvent } from 'react';
import { ChoiceGroup, Field, useTitle } from '../components/ui';
import { Icon } from '../components/Icon';
import { LINCOLNSHIRE, SITE } from '../content/site';
import { places, type PlaceCategory, type PlacesResult } from '../places';

const TOPICS = ['My account', 'Connecting my hospital or clinic', 'Privacy and my information', 'Something else'];

export function Contact() {
  useTitle('Contact');
  return (
    <>
      <section className="page-intro" aria-labelledby="contact-title">
        <div className="wrap">
          <h1 id="contact-title">Contact us</h1>
          <p className="lede">
            Questions about CareLink, your account, or bringing your clinic on board. We reply within one business day. For anything about your
            health, message your care team from your account or call your doctor’s office.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="form-title">
        <div className="wrap contact-grid">
          <div className="contact-form-col">
            <h2 id="form-title">Send us a message</h2>
            <ContactForm />
          </div>
          <div className="contact-direct">
            <h2>Or reach us directly</h2>
            <dl>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${SITE.phone.replace(/[^\d+]/g, '')}`}>{SITE.phone}</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                </dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>{SITE.hours}</dd>
              </div>
              <div>
                <dt>Mail</dt>
                <dd>
                  {SITE.company}
                  <br />
                  {SITE.address.join(', ')}
                </dd>
              </div>
            </dl>
            <div className="notice notice-critical">
              <Icon name="phone" />
              <p>
                <strong>In an emergency, call 911.</strong> This form and our phone line are not watched by doctors or nurses.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-ground" aria-labelledby="finder-title" id="find-care">
        <div className="wrap">
          <div className="finder-head">
            <div>
              <h2 id="finder-title">Find care near you</h2>
              <p>Pharmacies, hospitals and urgent care, and doctors by specialty, sorted by distance from your zip code.</p>
            </div>
          </div>
          <LocationFinder />
        </div>
      </section>
    </>
  );
}

function ContactForm() {
  const [values, setValues] = useState({ name: '', email: '', topic: TOPICS[0], message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!values.name.trim()) next.name = 'Enter your name so we know who to reply to.';
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = 'Enter a valid email address.';
    if (values.message.trim().length < 10) next.message = 'Tell us a little more, at least a sentence.';
    setErrors(next);
    if (Object.keys(next).length) {
      setTimeout(() => document.querySelector<HTMLElement>('.contact-form [aria-invalid="true"]')?.focus());
      return;
    }
    setSending(true);
    await new Promise((r) => setTimeout(r, 700));
    setSending(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="sent" role="status">
        <h3>
          <Icon name="checkCircle" />
          Thanks, {values.name.trim().split(' ')[0]}. We have your message.
        </h3>
        <p>
          We will reply to {values.email.trim()} within one business day. If it is about your health and cannot wait, call your doctor’s office.
        </p>
        <p>
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              setValues({ name: '', email: '', topic: TOPICS[0], message: '' });
              setSent(false);
            }}
          >
            Send another message
          </button>
        </p>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="form-row">
        <Field label="Full name" error={errors.name}>
          <input className="input" autoComplete="name" value={values.name} onChange={set('name')} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input className="input" type="email" autoComplete="email" value={values.email} onChange={set('email')} />
        </Field>
      </div>
      <Field label="What is this about?">
        <select className="select" value={values.topic} onChange={set('topic')}>
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <Field label="Message" hint="Please do not include medical details here." error={errors.message}>
        <textarea className="textarea" rows={6} value={values.message} onChange={set('message')} />
      </Field>
      <div>
        <button className="btn" type="submit" disabled={sending}>
          {sending ? <span className="spinner" aria-hidden="true" /> : <Icon name="send" />}
          {sending ? 'Sending' : 'Send message'}
        </button>
      </div>
    </form>
  );
}

const CATEGORIES: { value: PlaceCategory; label: string }[] = [
  { value: 'pharmacy', label: 'Pharmacies' },
  { value: 'hospital', label: 'Hospitals and urgent care' },
  { value: 'doctor', label: 'Doctors' },
];

function LocationFinder() {
  const [zip, setZip] = useState(LINCOLNSHIRE.zip);
  const [category, setCategory] = useState<PlaceCategory>('pharmacy');
  const [specialty, setSpecialty] = useState('');
  const [zipError, setZipError] = useState('');
  const [result, setResult] = useState<PlacesResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState<{ zip: string; label: string } | null>(null);

  useEffect(() => {
    void search();
    // Show nearby pharmacies on arrival, so the finder is never an empty box.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function search(e?: FormEvent) {
    e?.preventDefault();
    if (!/^\d{5}$/.test(zip.trim())) {
      setZipError(`Enter a 5-digit zip code, like ${LINCOLNSHIRE.zip}.`);
      document.getElementById('finder-zip')?.focus();
      return;
    }
    setZipError('');
    setSearching(true);
    const r = await places.search({ zip: zip.trim(), category, specialty: category === 'doctor' && specialty ? specialty : undefined });
    setResult(r);
    const label = category === 'doctor' ? (specialty ? `${specialty} doctors` : 'Doctors') : CATEGORIES.find((c) => c.value === category)!.label;
    setSearched({ zip: zip.trim(), label });
    setSearching(false);
  }

  return (
    <>
      <form className="finder-form" onSubmit={search} noValidate>
        <div className="field">
          <label htmlFor="finder-zip">Zip code</label>
          <input
            id="finder-zip"
            className="input"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, ''))}
            aria-invalid={zipError ? true : undefined}
            aria-describedby={zipError ? 'finder-zip-error' : undefined}
          />
          {zipError && (
            <p className="field-error" id="finder-zip-error">
              <Icon name="alert" />
              {zipError}
            </p>
          )}
        </div>
        <ChoiceGroup<PlaceCategory> legend="Looking for" options={CATEGORIES} value={category} onChange={setCategory} />
        <button className="btn" type="submit" disabled={searching}>
          {searching ? <span className="spinner" aria-hidden="true" /> : <Icon name="search" />}
          Search
        </button>
        {category === 'doctor' && (
          <div className="field specialty">
            <label htmlFor="finder-specialty">Specialty</label>
            <select id="finder-specialty" className="select" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
              <option value="">Any specialty</option>
              {places.specialties.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
      </form>

      <div className="finder-results" aria-live="polite">
        {!result && !searching && <p className="finder-note">Choose what you are looking for and search. Results show the closest places first.</p>}
        {result && searched && (
          <>
            <h3 className="visually-hidden">
              {searched.label} near {searched.zip}
            </h3>
            {result.note && (
              <p className="finder-note">
                <Icon name="info" />
                {result.note}
              </p>
            )}
            {result.places.length === 0 ? (
              <p style={{ marginTop: 16 }}>No {searched.label.toLowerCase()} in our listings yet. Try another specialty, or any specialty.</p>
            ) : (
              <ol className="place-list">
                {result.places.map((p) => (
                  <li className="place" key={p.id}>
                    <div>
                      <h3>{p.name}</h3>
                      {p.specialty && <p className="place-spec">{p.specialty}</p>}
                      <p className="place-meta">
                        <span>
                          <Icon name="pin" />
                          {p.address}
                        </span>
                      </p>
                      <p className="place-meta">
                        <a href={`tel:${p.phone.replace(/[^\d+]/g, '')}`}>
                          <Icon name="phone" />
                          {p.phone}
                        </a>
                        <span>
                          <Icon name="clock" />
                          {p.hours}
                        </span>
                      </p>
                    </div>
                    <p className="place-distance">
                      <strong>{p.distanceMiles.toFixed(1)}</strong> <span>miles away</span>
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
    </>
  );
}
