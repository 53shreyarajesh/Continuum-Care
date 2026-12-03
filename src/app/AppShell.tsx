import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Icon, type IconName } from '../components/Icon';
import { Logo } from '../components/Logo';
import { initials } from '../components/ui';
import { useAuth } from '../lib/auth';

export interface NavItem {
  to: string;
  label: string;
  short: string;
  icon: IconName;
  end?: boolean;
  badge?: number;
}

interface AppShellProps {
  variant: 'patient' | 'provider';
  home: string;
  nav: NavItem[];
  /** Shown left of the profile button: notifications, for example. */
  actions?: ReactNode;
  /** Account menu entries above "Sign out". */
  menu: { to: string; label: string; icon: IconName }[];
  /** Floating things that live on every page (the Care Assistant). */
  floating?: ReactNode;
  subtitle: string;
}

/** Closes a popover on outside click and Escape. */
export function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return { open, setOpen, ref };
}

function ProfileMenu({ menu, subtitle }: { menu: AppShellProps['menu']; subtitle: string }) {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const { open, setOpen, ref } = usePopover();
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);
  if (!session) return null;
  return (
    <div className="popover-wrap" ref={ref}>
      <button type="button" className="profile-btn" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)}>
        <span className="avatar" aria-hidden="true">
          {initials(session.displayName)}
        </span>
        <span className="profile-name">{session.displayName}</span>
        <Icon name="chevronDown" size={18} />
        <span className="visually-hidden">Account menu</span>
      </button>
      {open && (
        <div className="popover profile-pop">
          <div className="profile-pop-head">
            <strong>{session.displayName}</strong>
            <span className="meta">{subtitle}</span>
          </div>
          <ul>
            {menu.map((m) => (
              <li key={m.to}>
                <Link to={m.to}>
                  <Icon name={m.icon} />
                  {m.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  signOut();
                  navigate('/', { replace: true });
                }}
              >
                <Icon name="logout" />
                Sign out
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

export function AppShell({ variant, home, nav, actions, menu, floating, subtitle }: AppShellProps) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={`app app-${variant}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="app-top">
        <div className="app-top-inner">
          <Logo to={home} label="CareLink, go to Home" />
          <nav className="app-tabs" aria-label="Main">
            <ul>
              {nav.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end}>
                    <Icon name={n.icon} size={20} />
                    {n.label}
                    {!!n.badge && (
                      <span className="badge">
                        {n.badge}
                        <span className="visually-hidden"> new</span>
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="app-top-actions">
            {actions}
            <ProfileMenu menu={menu} subtitle={subtitle} />
          </div>
        </div>
      </header>

      <main id="main" className="app-main" tabIndex={-1}>
        <Outlet />
      </main>
      {floating}

      <nav className="app-bottom" aria-label="Main">
        <ul>
          {nav.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} end={n.end}>
                <span className="app-bottom-icon">
                  <Icon name={n.icon} />
                  {!!n.badge && <span className="dot" aria-hidden="true" />}
                </span>
                {n.short}
                {!!n.badge && <span className="visually-hidden">, {n.badge} new</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

/** Page heading used on every portal page. */
export function PageHead({ title, lede, actions, eyebrow }: { title: ReactNode; lede?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {lede && <p className="page-lede">{lede}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}
