import { Link } from 'react-router';

/** Two nodes joined by a dotted path: you, and your care team. */
export function LogoMark({ size = 30, tone = 'ink' }: { size?: number; tone?: 'ink' | 'light' }) {
  const ink = tone === 'ink' ? '#0f2a40' : '#ffffff';
  const fill = tone === 'ink' ? '#ffffff' : '#0b2236';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M8 24.5C10 15 18.5 19.5 24 8" fill="none" stroke="#3ba99c" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0.01 4.6" />
      <circle cx="7.5" cy="24.5" r="4.5" fill={ink} />
      <circle cx="24.5" cy="7.5" r="4" fill={fill} stroke={ink} strokeWidth="2.25" />
    </svg>
  );
}

export function Logo({ to = '/', tone = 'ink', label = 'CareLink home' }: { to?: string; tone?: 'ink' | 'light'; label?: string }) {
  return (
    <Link to={to} className={`logo logo-${tone}`} aria-label={label}>
      <LogoMark tone={tone} />
      <span aria-hidden="true">CareLink</span>
    </Link>
  );
}
