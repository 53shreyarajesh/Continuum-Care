import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Icon } from '../components/Icon';
import { Field, useTitle } from '../components/ui';
import { PHOTOS, type Photo } from '../content/photoCredits';
import { useAuth } from '../lib/auth';
import { provider, type Clinician, type Organization, type Role } from '../providers';

function PasswordInput({ value, onChange, autoComplete, ...rest }: { value: string; onChange: (v: string) => void; autoComplete: string; id?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="password-wrap">
      <input {...rest} className="input" type={show ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={(e) => onChange(e.target.value)} />
      <button type="button" className="password-toggle" onClick={() => setShow(!show)} aria-pressed={show}>
        <Icon name={show ? 'eyeOff' : 'eye'} />
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

function AuthShell({ tone, photo, side, children }: { tone: 'patient' | 'provider'; photo: Photo; side: ReactNode; children: ReactNode }) {
  return (
    <div className={tone === 'provider' ? 'auth-main auth-main-provider' : 'auth-main'}>
      <div className="wrap auth-page">
        <div className="auth-panel">{children}</div>
        <aside className="auth-side">
          <figure>
            <img src={photo.small} width={900} height={Math.round((photo.height / photo.width) * 900)} alt={photo.alt} />
          </figure>
          {side}
        </aside>
      </div>
    </div>
  );
}

function SignInForm({ role }: { role: Role }) {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const demo = provider.demoAccounts().find((a) => a.role === role)!;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  async function go(e?: FormEvent, creds = { email, password }) {
    e?.preventDefault();
    if (!creds.email.trim() || !creds.password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await signIn(role, creds.email, creds.password);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? (role === 'provider' ? '/provider' : '/app'), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <>
      <form className="auth-form" onSubmit={go} noValidate>
        {error && (
          <div className="notice notice-critical" role="alert">
            <Icon name="alert" />
            <p>{error}</p>
          </div>
        )}
        <Field label="Email">
          <input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password">
          <PasswordInput autoComplete="current-password" value={password} onChange={setPassword} />
        </Field>
        <div className="form-actions">
          <button className="btn" type="submit" disabled={busy}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? 'Logging in' : role === 'provider' ? 'Sign in' : 'Log in'}
          </button>
          <button type="button" className="text-btn" onClick={() => setForgot(!forgot)} aria-expanded={forgot}>
            Forgot your password?
          </button>
        </div>
        {forgot && (
          <p className="notice" role="status">
            <Icon name="info" />
            <span>
              We would email you a link to choose a new one. In this demo, use the demo account below.
            </span>
          </p>
        )}
      </form>

      <div className="demo-box">
        <p>
          <strong>Trying the demo?</strong>{' '}
          {role === 'provider'
            ? 'Sign in as Dr. Imani Okafor, an internal medicine doctor at Lakeside General, with ten visits today.'
            : 'Log in as Rosa Delgado, who is recovering from appendix surgery and has a follow-up visit next week.'}
        </p>
        <div>
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            disabled={busy}
            onClick={() => {
              setEmail(demo.email);
              setPassword(demo.password);
              void go(undefined, { email: demo.email, password: demo.password });
            }}
          >
            {role === 'provider' ? 'Sign in as Dr. Okafor' : 'Log in as Rosa'}
          </button>
        </div>
      </div>
    </>
  );
}

export function Login() {
  useTitle('Log in');
  return (
    <AuthShell
      tone="patient"
      photo={PHOTOS.consultSmile}
      side={
        <ul>
          <li>
            <Icon name="prep" />
            Tell your doctor how you are feeling before your visit
          </li>
          <li>
            <Icon name="activity" />
            Follow your recovery plan one day at a time
          </li>
          <li>
            <Icon name="calendar" />
            Book visits and referrals without the phone
          </li>
        </ul>
      }
    >
      <h1>Log in to CareLink</h1>
      <p>Use the email and password you chose when you signed up.</p>
      <SignInForm role="patient" />
      <p className="auth-alt">
        New to CareLink? <Link to="/signup">Create your account</Link>
        <br />
        Are you a clinician? <Link to="/provider/login">Provider sign-in</Link>
      </p>
    </AuthShell>
  );
}

export function ProviderLogin() {
  useTitle('Provider sign-in');
  return (
    <AuthShell
      tone="provider"
      photo={PHOTOS.officeConsult}
      side={
        <>
          <h2 className="visually-hidden">What you will find</h2>
          <ul>
            <li>
              <Icon name="calendar" />
              Today’s visits, with each patient’s visit prep ready to read
            </li>
            <li>
              <Icon name="flag" />
              Recovery check-ins that need your attention, flagged at the top
            </li>
            <li>
              <Icon name="records" />
              Patient records, scans, referrals and messages in one place
            </li>
          </ul>
        </>
      }
    >
      <p className="label">For clinicians and staff</p>
      <h1 style={{ marginTop: 10 }}>Provider sign-in</h1>
      <p>For doctors, nurses and staff at hospitals and clinics connected to CareLink.</p>
      <SignInForm role="provider" />
      <p className="auth-alt">
        Looking for your own care? <Link to="/login">Patient log in</Link>
      </p>
    </AuthShell>
  );
}

// ---------- Sign up ----------

interface SignUpValues {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  organizationId: string;
  primaryClinicianId: string;
  memberId: string;
  password: string;
  agree: boolean;
}

export function SignUp() {
  useTitle('Create your account');
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [v, setV] = useState<SignUpValues>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    email: '',
    phone: '',
    organizationId: provider.organization.id,
    primaryClinicianId: '',
    memberId: '',
    password: '',
    agree: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof SignUpValues, string>>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [clinicians, setClinicians] = useState<Clinician[]>([]);

  useEffect(() => {
    provider.listOrganizations().then(setOrgs);
  }, []);
  useEffect(() => {
    provider.listClinicians(v.organizationId).then(setClinicians);
  }, [v.organizationId]);

  const set = <K extends keyof SignUpValues>(k: K, value: SignUpValues[K]) => setV((prev) => ({ ...prev, [k]: value }));

  function focusFirstError() {
    setTimeout(() => document.querySelector<HTMLElement>('.auth-form [aria-invalid="true"]')?.focus());
  }

  function checkStep1() {
    const e: typeof errors = {};
    if (!v.firstName.trim()) e.firstName = 'Enter your first name.';
    if (!v.lastName.trim()) e.lastName = 'Enter your last name.';
    if (!v.dateOfBirth) e.dateOfBirth = 'Enter your date of birth. It helps us find your record.';
    else if (new Date(v.dateOfBirth) > new Date()) e.dateOfBirth = 'Date of birth must be in the past.';
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = 'Enter an email address like name@example.com.';
    if (v.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a 10-digit phone number.';
    setErrors(e);
    if (Object.keys(e).length) focusFirstError();
    return Object.keys(e).length === 0;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (step === 1) {
      if (checkStep1()) {
        setStep(2);
        window.scrollTo(0, 0);
      }
      return;
    }
    const errs: typeof errors = {};
    if (v.password.length < 8) errs.password = 'Use at least 8 characters.';
    if (!v.agree) errs.agree = 'Please agree to the terms and privacy notice to continue.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      focusFirstError();
      return;
    }
    setBusy(true);
    setFormError('');
    try {
      await signUp({
        firstName: v.firstName,
        lastName: v.lastName,
        dateOfBirth: v.dateOfBirth,
        email: v.email,
        phone: v.phone,
        password: v.password,
        organizationId: v.organizationId,
        primaryClinicianId: v.primaryClinicianId || undefined,
        memberId: v.memberId || undefined,
      });
      navigate('/app', { replace: true, state: { welcome: true } });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <AuthShell
      tone="patient"
      photo={PHOTOS.officeConsult}
      side={
        <ul>
          <li>
            <Icon name="clock" />
            About three minutes
          </li>
          <li>
            <Icon name="lock" />
            Only your care team sees your health answers
          </li>
          <li>
            <Icon name="heart" />
            Free for patients
          </li>
        </ul>
      }
    >
      <h1>Create your account</h1>
      <p>We use these details to find your record at your hospital or clinic.</p>
      <ol className="signup-steps" aria-label="Steps">
        <li aria-current={step === 1 ? 'step' : undefined} className={step > 1 ? 'done' : undefined}>
          <span className="n">{step > 1 ? <Icon name="check" size={14} /> : 1}</span>
          About you
        </li>
        <li aria-current={step === 2 ? 'step' : undefined}>
          <span className="n">2</span>
          Your care
        </li>
      </ol>

      <form className="auth-form" onSubmit={submit} noValidate>
        {formError && (
          <div className="notice notice-critical" role="alert">
            <Icon name="alert" />
            <p>
              {formError} <Link to="/login">Log in</Link>
            </p>
          </div>
        )}

        {step === 1 ? (
          <>
            <div className="form-row">
              <Field label="First name" error={errors.firstName}>
                <input className="input" autoComplete="given-name" value={v.firstName} onChange={(e) => set('firstName', e.target.value)} />
              </Field>
              <Field label="Last name" error={errors.lastName}>
                <input className="input" autoComplete="family-name" value={v.lastName} onChange={(e) => set('lastName', e.target.value)} />
              </Field>
            </div>
            <Field label="Date of birth" error={errors.dateOfBirth}>
              <input className="input" type="date" autoComplete="bday" value={v.dateOfBirth} onChange={(e) => set('dateOfBirth', e.target.value)} />
            </Field>
            <Field label="Email" hint="You will use this to log in." error={errors.email}>
              <input className="input" type="email" autoComplete="email" value={v.email} onChange={(e) => set('email', e.target.value)} />
            </Field>
            <Field label="Mobile phone" hint="For appointment reminders. We never share it." error={errors.phone}>
              <input className="input" type="tel" autoComplete="tel" value={v.phone} onChange={(e) => set('phone', e.target.value)} />
            </Field>
            <div className="form-actions">
              <button className="btn" type="submit">
                Continue
                <Icon name="arrowRight" />
              </button>
            </div>
          </>
        ) : (
          <>
            <Field label="Your hospital or clinic">
              <select className="select" value={v.organizationId} onChange={(e) => (set('organizationId', e.target.value), set('primaryClinicianId', ''))}>
                {orgs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Your main doctor (optional)" hint="Pick the doctor you see most. You can change this later.">
              <select className="select" value={v.primaryClinicianId} onChange={(e) => set('primaryClinicianId', e.target.value)}>
                <option value="">I am not sure</option>
                {clinicians.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}, {c.specialty.toLowerCase()}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Insurance member ID (optional)" hint="It is on the front of your insurance card.">
              <input className="input" value={v.memberId} onChange={(e) => set('memberId', e.target.value)} />
            </Field>
            <Field label="Choose a password" hint="At least 8 characters." error={errors.password}>
              <PasswordInput autoComplete="new-password" value={v.password} onChange={(val) => set('password', val)} />
            </Field>
            <div className="field">
              <label className="check">
                <input type="checkbox" checked={v.agree} onChange={(e) => set('agree', e.target.checked)} aria-invalid={errors.agree ? true : undefined} />
                <span>
                  I agree to the <Link to="/terms">terms of use</Link> and the <Link to="/privacy">privacy notice</Link>.
                </span>
              </label>
              {errors.agree && (
                <p className="field-error">
                  <Icon name="alert" />
                  {errors.agree}
                </p>
              )}
            </div>
            <div className="form-actions">
              <button className="btn" type="submit" disabled={busy}>
                {busy && <span className="spinner" aria-hidden="true" />}
                {busy ? 'Creating your account' : 'Create account'}
              </button>
              <button type="button" className="text-btn" onClick={() => setStep(1)}>
                <Icon name="arrowLeft" />
                Back
              </button>
            </div>
          </>
        )}
      </form>
      <p className="auth-alt">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  );
}
