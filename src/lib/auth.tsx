import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { SITE } from '../content/site';
import { provider, type Role, type Session, type SignUpDetails } from '../providers';

// The session lives in sessionStorage, so closing the browser signs you out.
const KEY = 'carelink.session';

interface Auth {
  session: Session | null;
  signIn: (role: Role, email: string, password: string) => Promise<Session>;
  signUp: (details: SignUpDetails) => Promise<Session>;
  signOut: () => void;
}

const AuthContext = createContext<Auth | null>(null);

// Development only: ?as=patient or ?as=provider opens a portal as the demo
// account, so screenshot tools can reach signed-in pages.
const DEV_SESSIONS: Record<string, Session> = {
  patient: { role: 'patient', userId: 'p-rosa', displayName: 'Rosa Delgado', email: SITE.email },
  provider: { role: 'provider', userId: 'c-okafor', displayName: 'Dr. Imani Okafor', email: SITE.email },
};

function stored(): Session | null {
  const as = import.meta.env.DEV ? new URLSearchParams(location.search).get('as') : null;
  if (as && DEV_SESSIONS[as]) return DEV_SESSIONS[as];
  try {
    const raw = sessionStorage.getItem(KEY);
    const session = raw ? (JSON.parse(raw) as Session) : null;
    if (provider.id === 'lakeside-demo' && session && DEV_SESSIONS[session.role]?.userId === session.userId) {
      return { ...session, email: SITE.email };
    }
    return session;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(stored);

  const keep = useCallback((s: Session | null) => {
    setSession(s);
    try {
      if (s) sessionStorage.setItem(KEY, JSON.stringify(s));
      else sessionStorage.removeItem(KEY);
    } catch {
      // Storage blocked: the session still lasts for this page.
    }
  }, []);

  const value = useMemo<Auth>(
    () => ({
      session,
      signIn: async (role, email, password) => {
        const s = await provider.signIn(role, email, password);
        keep(s);
        return s;
      },
      signUp: async (details) => {
        const s = await provider.signUp(details);
        keep(s);
        return s;
      },
      signOut: () => keep(null),
    }),
    [session, keep],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/** The signed-in session for a portal page. Only use under RequireRole. */
export function useSession(): Session {
  const { session } = useAuth();
  if (!session) throw new Error('No session');
  return session;
}

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { session } = useAuth();
  const location = useLocation();
  if (!session || session.role !== role) {
    const to = role === 'provider' ? '/provider/login' : '/login';
    return <Navigate to={to} replace state={{ from: location.pathname + location.search }} />;
  }
  return children;
}
