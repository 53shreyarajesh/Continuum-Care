import {
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { isGitHubPages } from '../config';
import { Icon, type IconName } from './Icon';

export function SkipLink() {
  return (
    <a
      className="skip-link"
      href="#main"
      onClick={(event) => {
        if (isGitHubPages) {
          event.preventDefault();
          document.getElementById('main')?.focus();
        }
      }}
    >
      Skip to content
    </a>
  );
}

// ---------- Page title ----------

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · CareLink` : 'CareLink';
  }, [title]);
}

// ---------- Fields ----------

interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  /** A single input, select or textarea. Its id, aria-describedby and aria-invalid are set here. */
  children: ReactElement<Record<string, unknown>>;
  className?: string;
}

export function Field({ label, hint, error, children, className }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const described = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const control = cloneElement(children, { id, 'aria-describedby': described, 'aria-invalid': error ? true : undefined });
  return (
    <div className={`field ${className ?? ''}`}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p className="hint" id={hintId}>
          {hint}
        </p>
      )}
      {control}
      {error && (
        <p className="field-error" id={errorId}>
          <Icon name="alert" />
          {error}
        </p>
      )}
    </div>
  );
}

// ---------- Choices ----------

interface ChoiceGroupProps<T extends string> {
  legend: ReactNode;
  hint?: ReactNode;
  options: readonly T[] | readonly { value: T; label: ReactNode }[];
  value: T | undefined;
  onChange: (value: T) => void;
  className?: string;
  name?: string;
}

function normalise<T extends string>(options: ChoiceGroupProps<T>['options']) {
  return (options as readonly (T | { value: T; label: ReactNode })[]).map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
}

/** A single-choice group of pills (real radios underneath). */
export function ChoiceGroup<T extends string>({ legend, hint, options, value, onChange, className, name }: ChoiceGroupProps<T>) {
  const id = useId();
  return (
    <fieldset className={`choice-field ${className ?? ''}`} aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend>{legend}</legend>
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      <div className="choices">
        {normalise(options).map((o) => (
          <label className="choice" key={o.value}>
            <input type="radio" name={name ?? id} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>
              {value === o.value && <Icon name="check" />}
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface MultiChoiceProps {
  legend: ReactNode;
  hint?: ReactNode;
  options: readonly string[];
  value: string[];
  onChange: (value: string[]) => void;
}

export function MultiChoice({ legend, hint, options, value, onChange }: MultiChoiceProps) {
  const id = useId();
  return (
    <fieldset className="choice-field" aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend>{legend}</legend>
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      <div className="choices">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <label className="choice" key={o}>
              <input type="checkbox" checked={on} onChange={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])} />
              <span>
                {on && <Icon name="check" />}
                {o}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function YesNo({ legend, value, onChange, hint }: { legend: ReactNode; value: 'yes' | 'no' | undefined; onChange: (v: 'yes' | 'no') => void; hint?: ReactNode }) {
  return (
    <ChoiceGroup
      className="yesno"
      legend={legend}
      hint={hint}
      options={[
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ]}
      value={value}
      onChange={onChange}
    />
  );
}

const PAIN_WORDS = ['No pain', 'Barely there', 'Mild', 'Mild', 'Moderate', 'Moderate', 'Hard to ignore', 'Severe', 'Severe', 'Very severe', 'Worst imaginable'];

export function painWord(n: number) {
  return PAIN_WORDS[Math.max(0, Math.min(10, n))];
}

export function PainScale({ legend, hint, value, onChange }: { legend: ReactNode; hint?: ReactNode; value: number | undefined; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <fieldset className="pain-scale" aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend>{legend}</legend>
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      <div className="scale">
        {Array.from({ length: 11 }, (_, n) => (
          <label className="choice" key={n}>
            <input type="radio" name={id} value={n} checked={value === n} onChange={() => onChange(n)} aria-label={`${n}, ${painWord(n)}`} />
            <span aria-hidden="true">{n}</span>
          </label>
        ))}
      </div>
      <div className="scale-ends" aria-hidden="true">
        <span>0 No pain</span>
        <span className="scale-now">{value !== undefined ? `${value}: ${painWord(value)}` : ''}</span>
        <span>10 Worst</span>
      </div>
    </fieldset>
  );
}

// ---------- States ----------

export function Skeleton({ lines = 3, height = 18 }: { lines?: number; height?: number }) {
  return (
    <div className="skeleton-group" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="skeleton" style={{ height, width: `${[100, 86, 64, 92, 72][i % 5]}%` }} />
      ))}
    </div>
  );
}

export function Loading({ label = 'Loading', lines = 3 }: { label?: string; lines?: number }) {
  return (
    <div className="loading" role="status">
      <span className="visually-hidden">{label}</span>
      <Skeleton lines={lines} />
    </div>
  );
}

export function ErrorState({ error, retry, what = 'this' }: { error: Error; retry?: () => void; what?: string }) {
  return (
    <div className="notice notice-critical" role="alert">
      <Icon name="alert" />
      <div>
        <p>
          <strong>We could not load {what}.</strong> {error.message}
        </p>
        {retry && (
          <button type="button" className="text-btn" onClick={retry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function Empty({ icon = 'inbox', title, children }: { icon?: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <Icon name={icon} size={28} />
      <div>
        <p className="empty-title">{title}</p>
        {children && <div className="empty-body">{children}</div>}
      </div>
    </div>
  );
}

// ---------- Dialog ----------

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}

export function Dialog({ open, onClose, title, children, wide }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`dialog ${wide ? 'dialog-wide' : ''}`}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open && (
        <div className="dialog-body">
          <div className="dialog-head">
            <h2 id={titleId} className="dialog-title">
              {title}
            </h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              <Icon name="close" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

// ---------- Toast ----------

interface ToastMessage {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
}

const ToastContext = createContext<(text: string, action?: ToastMessage['action']) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timer = useRef<number>(undefined);
  const show = useCallback((text: string, action?: ToastMessage['action']) => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), text, action });
    timer.current = window.setTimeout(() => setToast(null), action ? 7000 : 4500);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="toast-region">
        {toast && (
          <div className="toast" key={toast.id}>
            <Icon name="checkCircle" />
            <span>{toast.text}</span>
            {toast.action && (
              <button
                type="button"
                className="text-btn"
                onClick={() => {
                  toast.action!.run();
                  setToast(null);
                }}
              >
                {toast.action.label}
              </button>
            )}
            <button type="button" className="icon-btn toast-close" aria-label="Dismiss" onClick={() => setToast(null)}>
              <Icon name="close" size={18} />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// ---------- Misc ----------

export function initials(name: string) {
  return name
    .replace(/^Dr\.?\s+/, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}
