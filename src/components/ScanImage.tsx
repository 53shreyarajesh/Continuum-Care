import { useId } from 'react';
import type { ScanRender } from '../providers';

// Scans are drawn in code: soft shapes, blur and film grain, so the demo has
// believable imaging without shipping real patient images.

interface ScanImageProps {
  render: ScanRender;
  label?: string; // corner overlay, like a viewer would show
  side?: string;
  className?: string;
}

export function ScanImage({ render, label, side = 'L', className }: ScanImageProps) {
  const uid = useId().replace(/:/g, '');
  const blur = `b${uid}`;
  const soft = `s${uid}`;
  const grain = `g${uid}`;
  const wide = render === 'dental-pano';
  const W = wide ? 600 : 400;
  const H = wide ? 300 : 400;

  if (render === 'report') {
    return (
      <svg viewBox="0 0 400 400" className={`scan scan-report ${className ?? ''}`} aria-hidden="true">
        <rect width="400" height="400" fill="#f5f8f9" />
        <rect x="110" y="60" width="180" height="250" rx="10" fill="#fff" stroke="#b4c6ce" strokeWidth="2" />
        {[100, 124, 148, 172, 196, 220, 244].map((y, i) => (
          <rect key={y} x="134" y={y} width={i % 3 === 2 ? 90 : 132} height="8" rx="4" fill="#d3dee3" />
        ))}
        <rect x="134" y="76" width="70" height="10" rx="5" fill="#3a5568" />
      </svg>
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`scan ${className ?? ''}`} aria-hidden="true">
      <defs>
        <filter id={blur} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={soft} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id={grain}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0.16" />
          </feComponentTransfer>
        </filter>
        <radialGradient id={`v${uid}`} cx="50%" cy="50%" r="70%">
          <stop offset="60%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.75" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="#06090c" />
      <Body render={render} blur={`url(#${blur})`} soft={`url(#${soft})`} />
      <rect width={W} height={H} filter={`url(#${grain})`} />
      <rect width={W} height={H} fill={`url(#v${uid})`} />
      {label && (
        <text x="14" y="24" className="scan-overlay">
          {label}
        </text>
      )}
      {render !== 'ultrasound' && (
        <text x={W - 26} y="28" className="scan-overlay scan-side">
          {side}
        </text>
      )}
    </svg>
  );
}

function Body({ render, blur, soft }: { render: Exclude<ScanRender, 'report'>; blur: string; soft: string }) {
  switch (render) {
    case 'chest-xray':
      return (
        <g>
          <ellipse cx="200" cy="215" rx="150" ry="170" fill="#7b8790" filter={blur} opacity="0.55" />
          <path d="M120 110 C 70 160, 70 300, 110 340 L 180 330 C 186 250, 184 170, 170 112 Z" fill="#11171c" filter={blur} />
          <path d="M280 110 C 330 160, 334 300, 292 340 L 222 330 C 216 250, 218 170, 232 112 Z" fill="#11171c" filter={blur} />
          <ellipse cx="222" cy="262" rx="58" ry="62" fill="#9aa5ad" opacity="0.7" filter={blur} />
          <rect x="190" y="40" width="22" height="330" rx="10" fill="#c9d1d6" opacity="0.75" filter={soft} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i} fill="none" stroke="#d7dde0" strokeOpacity={0.42 - i * 0.03} strokeWidth="7" filter={soft}>
              <path d={`M196 ${92 + i * 30} C ${150 - i * 4} ${84 + i * 30}, ${96 - i * 2} ${110 + i * 30}, ${86 - i} ${150 + i * 28}`} />
              <path d={`M206 ${92 + i * 30} C ${252 + i * 4} ${84 + i * 30}, ${306 + i * 2} ${110 + i * 30}, ${316 + i} ${150 + i * 28}`} />
            </g>
          ))}
          <path d="M80 92 C 130 74, 170 84, 196 96 M320 92 C 270 74, 230 84, 206 96" stroke="#e6ebee" strokeWidth="10" strokeOpacity="0.6" fill="none" filter={soft} />
          <path d="M60 360 C 120 336, 170 344, 200 352 C 230 344, 280 336, 340 360 L 400 400 L 0 400 Z" fill="#c4ccd1" opacity="0.55" filter={blur} />
        </g>
      );
    case 'knee-xray':
      return (
        <g>
          <path d="M150 0 L 250 0 L 256 150 C 290 170, 296 196, 280 206 L 120 206 C 104 196, 110 170, 144 150 Z" fill="#c9d1d6" opacity="0.85" filter={soft} />
          <path d="M160 0 L 240 0 L 242 140 L 158 140 Z" fill="#8d979e" opacity="0.6" filter={blur} />
          <path d="M126 222 L 274 222 C 286 236, 270 250, 252 258 L 244 400 L 156 400 L 148 258 C 130 250, 114 236, 126 222 Z" fill="#c4ccd1" opacity="0.85" filter={soft} />
          <path d="M268 250 L 296 252 L 290 400 L 272 400 Z" fill="#aeb7bd" opacity="0.65" filter={soft} />
          <ellipse cx="200" cy="150" rx="34" ry="44" fill="#e1e6e9" opacity="0.45" filter={soft} />
          <rect x="120" y="206" width="160" height="16" fill="#0a0f13" filter={soft} />
        </g>
      );
    case 'hand-xray':
      return (
        <g fill="#cbd3d8" filter={soft} opacity="0.85">
          <path d="M120 400 L 140 300 L 260 300 L 290 400 Z" opacity="0.7" />
          {[
            [150, 300, 120, 160, -14],
            [178, 296, 170, 110, -4],
            [206, 294, 214, 100, 2],
            [232, 296, 252, 118, 8],
            [258, 302, 300, 196, 26],
          ].map(([x1, y1, x2, y2], i) => {
            const segs = i === 4 ? 2 : 3;
            return (
              <g key={i}>
                {Array.from({ length: segs + 1 }, (_, k) => {
                  const t0 = k / (segs + 1);
                  const t1 = (k + 0.82) / (segs + 1);
                  const ax = x1 + (x2 - x1) * t0;
                  const ay = y1 + (y2 - y1) * t0 + (k === 0 ? 70 : 0);
                  const bx = x1 + (x2 - x1) * t1;
                  const by = y1 + (y2 - y1) * t1;
                  return <line key={k} x1={ax} y1={ay} x2={bx} y2={by} stroke="#cbd3d8" strokeWidth={14 - k * 2} strokeLinecap="round" />;
                })}
              </g>
            );
          })}
        </g>
      );
    case 'dental-pano':
      return (
        <g>
          <path d="M40 120 C 120 40, 480 40, 560 120 C 540 250, 60 250, 40 120 Z" fill="#59636a" opacity="0.5" filter={blur} />
          {Array.from({ length: 14 }, (_, i) => {
            const x = 96 + i * 30;
            const lift = Math.abs(i - 6.5) * 3;
            return (
              <g key={i} filter={soft}>
                <rect x={x} y={70 + lift} width="22" height="66" rx="10" fill="#dfe4e7" opacity="0.88" />
                <rect x={x + 2} y={156 - lift / 2} width="20" height="62" rx="9" fill="#d6dce0" opacity="0.85" />
                {i === 3 && <rect x={x + 5} y={160} width="10" height="12" rx="3" fill="#ffffff" />}
                {i === 10 && <rect x={x + 4} y={84 + lift} width="12" height="12" rx="3" fill="#ffffff" />}
              </g>
            );
          })}
          <rect x="70" y="146" width="460" height="8" fill="#0b1014" filter={soft} />
        </g>
      );
    case 'ct-abdomen':
      return (
        <g>
          <ellipse cx="200" cy="210" rx="170" ry="130" fill="#4f585e" filter={soft} />
          <ellipse cx="200" cy="210" rx="158" ry="118" fill="#7c868c" filter={soft} />
          <path d="M70 170 C 90 110, 170 104, 196 150 C 200 200, 150 236, 96 236 C 74 224, 64 196, 70 170 Z" fill="#9aa4aa" filter={soft} />
          <ellipse cx="282" cy="170" rx="44" ry="30" fill="#8c969c" filter={soft} />
          <ellipse cx="140" cy="262" rx="22" ry="30" fill="#b5bec3" filter={soft} />
          <ellipse cx="262" cy="262" rx="22" ry="30" fill="#b5bec3" filter={soft} />
          <circle cx="214" cy="250" r="12" fill="#d0d7db" filter={soft} />
          <path d="M176 296 L 224 296 L 232 330 L 168 330 Z" fill="#eef1f3" filter={soft} />
          <circle cx="200" cy="286" r="20" fill="#e4e8eb" filter={soft} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={210 + Math.cos(i * 1.3) * 50} cy={196 + Math.sin(i * 1.7) * 26} r={12 + (i % 2) * 4} fill="#2a3136" filter={soft} />
          ))}
        </g>
      );
    case 'ct-head':
      return (
        <g>
          <ellipse cx="200" cy="204" rx="138" ry="168" fill="#e8ecee" filter={soft} />
          <ellipse cx="200" cy="204" rx="126" ry="156" fill="#7a8489" filter={soft} />
          <ellipse cx="200" cy="204" rx="118" ry="148" fill="#8b959a" filter={blur} />
          <path d="M184 160 C 160 170, 156 220, 178 240 L 190 210 Z M216 160 C 240 170, 244 220, 222 240 L 210 210 Z" fill="#1f262b" filter={soft} />
          <line x1="200" y1="60" x2="200" y2="350" stroke="#a7b0b5" strokeWidth="2" filter={soft} />
        </g>
      );
    case 'mri-knee':
      return (
        <g>
          <rect x="0" y="0" width="400" height="400" fill="#1b2126" />
          <path d="M130 0 L 260 0 L 270 160 C 300 190, 276 214, 230 214 L 160 214 C 120 214, 104 186, 128 160 Z" fill="#8e989e" filter={soft} />
          <path d="M120 236 L 282 236 C 290 260, 270 270, 258 276 L 250 400 L 150 400 L 142 276 C 128 270, 112 260, 120 236 Z" fill="#848e94" filter={soft} />
          <path d="M150 214 C 180 226, 220 226, 250 214 L 250 236 L 150 236 Z" fill="#2c343a" filter={soft} />
          <path d="M268 60 C 300 110, 304 170, 282 220" stroke="#c9d1d6" strokeWidth="10" fill="none" filter={soft} opacity="0.6" />
          <path d="M170 140 C 190 180, 210 200, 236 240" stroke="#11171c" strokeWidth="9" fill="none" filter={soft} />
        </g>
      );
    case 'ultrasound':
      return (
        <g>
          <path d="M200 30 L 370 330 C 270 390, 130 390, 30 330 Z" fill="#3a4247" filter={soft} />
          <path d="M200 30 L 370 330 C 270 390, 130 390, 30 330 Z" fill="#8e989e" opacity="0.35" filter={blur} />
          <ellipse cx="206" cy="220" rx="70" ry="48" fill="#0b1013" filter={soft} />
          <path d="M136 226 C 170 286, 250 286, 278 222" stroke="#cdd4d8" strokeWidth="6" fill="none" filter={soft} opacity="0.7" />
        </g>
      );
  }
}
