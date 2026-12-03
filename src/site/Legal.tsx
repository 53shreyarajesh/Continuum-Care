import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from '../components/Icon';
import { useTitle } from '../components/ui';
import { SITE } from '../content/site';

function PolicyPage({ title, lede, children }: { title: string; lede: string; children: ReactNode }) {
  useTitle(title);
  return (
    <>
      <section className="page-intro">
        <div className="wrap">
          <h1>{title}</h1>
          <p className="lede">{lede}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          <p className="notice notice-attention">
            <Icon name="info" />
            <span>This is placeholder text for the CareLink demo. Have it reviewed before launch.</span>
          </p>
          {children}
        </div>
      </section>
    </>
  );
}

export function Privacy() {
  return (
    <PolicyPage title="Privacy notice" lede="What we collect, why, who sees it, and the choices you have.">
      <h2>What we collect</h2>
      <p>Your name, date of birth and contact details; the hospital or clinic you connect to; and what you tell us in visit prep, check-ins and messages.</p>
      <h2>Who sees it</h2>
      <ul>
        <li>The doctors, nurses and staff at the hospital or clinic you connect to.</li>
        <li>A doctor you are referred to, and only what that doctor needs.</li>
        <li>A small number of CareLink staff, only to fix a problem you report.</li>
      </ul>
      <h2>What we never do</h2>
      <p>We never sell your information, show you ads, or share it with advertisers or data brokers.</p>
      <h2>Your choices</h2>
      <p>
        You can download your records, correct your details, or close your account from Settings. To ask a question, write to {SITE.email}.
      </p>
    </PolicyPage>
  );
}

export function Terms() {
  return (
    <PolicyPage title="Terms of use" lede="The plain-language rules for using CareLink.">
      <h2>CareLink is not for emergencies</h2>
      <p>If you think you are having a medical emergency, call 911. Messages and check-ins are read during clinic hours, not around the clock.</p>
      <h2>General information, not a diagnosis</h2>
      <p>The Care Assistant and the guides in CareLink give general health information. They do not replace advice from your own doctor.</p>
      <h2>Your account</h2>
      <p>Keep your password to yourself, and tell us straight away if you think someone else has used your account.</p>
    </PolicyPage>
  );
}

export function Accessibility() {
  return (
    <PolicyPage title="Accessibility" lede="CareLink should work for everyone, including people who use a screen reader, a keyboard, or large text.">
      <h2>What we aim for</h2>
      <ul>
        <li>WCAG 2.2 level AA across the site and both portals.</li>
        <li>Text that can be enlarged to 200% without losing anything.</li>
        <li>Strong contrast, and a visible label on every field.</li>
        <li>Every action reachable with a keyboard, and a clear focus outline.</li>
        <li>No motion you cannot turn off: we follow your device’s reduce motion setting.</li>
        <li>Typefaces chosen for reading: Atkinson Hyperlegible Next, designed by the Braille Institute.</li>
      </ul>
      <h2>Tell us what is hard to use</h2>
      <p>
        Call {SITE.phone} or <Link to="/contact">send us a message</Link>. We will help you with what you needed, then fix the problem.
      </p>
    </PolicyPage>
  );
}

export function NotFound() {
  useTitle('Page not found');
  return (
    <section className="page-intro" style={{ minHeight: '60vh' }}>
      <div className="wrap">
        <h1>We could not find that page</h1>
        <p className="lede">The link may be old, or the address may have a typo.</p>
        <p style={{ marginTop: 28 }}>
          <Link className="btn" to="/">
            Go to the home page
          </Link>
        </p>
      </div>
    </section>
  );
}
