import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { PHOTO_CREDITS } from '../content/photoCredits';
import { SITE } from '../content/site';
import { useAuth } from '../lib/auth';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function SiteLayout() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

function SiteHeader({ menuOpen, setMenuOpen }: { menuOpen: boolean; setMenuOpen: (v: boolean) => void }) {
  const { session } = useAuth();
  const portal = session ? (session.role === 'provider' ? '/provider' : '/app') : null;
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Logo />
        <nav className="site-nav" aria-label="Main">
          <ul>
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} end={n.end}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-auth">
          {portal ? (
            <Link className="btn btn-sm" to={portal}>
              Go to my account
            </Link>
          ) : (
            <>
              <Link className="btn btn-sm btn-outline" to="/login">
                Log in
              </Link>
              <Link className="btn btn-sm site-signup" to="/signup">
                Sign up
              </Link>
            </>
          )}
          <button
            type="button"
            className="icon-btn site-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
            <span className="visually-hidden">Menu</span>
          </button>
        </div>
      </div>
      <div id="site-menu" className="site-menu" hidden={!menuOpen}>
        <ul>
          {NAV.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} end={n.end}>
                {n.label}
                <Icon name="chevronRight" />
              </NavLink>
            </li>
          ))}
        </ul>
        {!portal && (
          <Link className="btn btn-block" to="/signup">
            Create your account
          </Link>
        )}
      </div>
    </header>
  );
}

function SiteFooter() {
  const photographers = [...new Set(PHOTO_CREDITS.map((p) => p.photographer))];
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-lead">
          <Logo tone="light" />
          <p>Tell your care team how you are doing before every visit, and follow your recovery one day at a time after a hospital stay.</p>
        </div>

        <div className="footer-cols">
          <section aria-labelledby="f-contact">
            <h2 id="f-contact">Contact</h2>
            <address>
              {SITE.address.map((l) => (
                <span key={l}>{l}</span>
              ))}
              <a href={`tel:${SITE.phone.replace(/\D/g, '')}`}>{SITE.phone}</a>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              <span className="footer-dim">{SITE.hours}</span>
            </address>
          </section>

          <section aria-labelledby="f-links">
            <h2 id="f-links">CareLink</h2>
            <ul>
              <li>
                <Link to="/about">How it works</Link>
              </li>
              <li>
                <Link to="/contact">Find care near you</Link>
              </li>
              <li>
                <Link to="/login">Log in</Link>
              </li>
              <li>
                <Link to="/signup">Create your account</Link>
              </li>
              <li>
                <Link to="/provider/login">Provider sign-in</Link>
              </li>
            </ul>
          </section>

          <section aria-labelledby="f-policies">
            <h2 id="f-policies">Policies</h2>
            <ul>
              <li>
                <Link to="/privacy">Privacy</Link>
              </li>
              <li>
                <Link to="/terms">Terms of use</Link>
              </li>
              <li>
                <Link to="/accessibility">Accessibility</Link>
              </li>
            </ul>
          </section>

          <section aria-labelledby="f-a11y" className="footer-a11y">
            <h2 id="f-a11y">Accessibility</h2>
            <p>
              We build CareLink to meet WCAG 2.2 AA: text you can enlarge to 200%, strong contrast, a label on every field, and every
              action reachable with a keyboard or screen reader. If anything is hard to use, call or write to us and we will help, then fix it.
            </p>
          </section>
        </div>

        <div className="footer-emergency">
          <Icon name="phone" />
          <p>
            <strong>CareLink is not for emergencies.</strong> If you think you are having a medical emergency, call 911. If you are thinking about
            harming yourself, call or text 988.
          </p>
        </div>

        <div className="footer-base">
          <p>
            © {SITE.year} {SITE.company}. Lakeside General Hospital and everyone in this demo are fictional.
          </p>
          <p>
            Photographs from Unsplash by{' '}
            {photographers.map((name, i) => {
              const p = PHOTO_CREDITS.find((x) => x.photographer === name)!;
              return (
                <span key={name}>
                  {i > 0 && (i === photographers.length - 1 ? ' and ' : ', ')}
                  <a href={p.url} target="_blank" rel="noreferrer">
                    {name}
                  </a>
                </span>
              );
            })}
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
