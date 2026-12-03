import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { PageHead } from '../app/AppShell';
import { Icon } from '../components/Icon';
import { ScanImage } from '../components/ScanImage';
import { Dialog, Empty, Field, Loading, useTitle, useToast } from '../components/ui';
import { formatDate } from '../lib/dates';
import { useDirectory } from '../lib/directory';
import { useAsync } from '../lib/useAsync';
import { provider, type ImagingStudy, type Insurance, type PatientDocument, type Referral, type ReferralStatus } from '../providers';
import { VisitSummaryBody } from './Appointments';
import { usePatient } from './PatientLayout';

const SECTIONS = [
  { id: 'summaries', label: 'Visit summaries' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'medications', label: 'Medicines' },
  { id: 'history', label: 'Health history' },
  { id: 'insurance', label: 'Insurance' },
  { id: 'scans', label: 'Scans and X-rays' },
  { id: 'documents', label: 'Documents' },
];

export function ReferralTag({ status }: { status: ReferralStatus }) {
  if (status === 'Completed')
    return (
      <span className="tag">
        <Icon name="checkCircle" />
        Completed
      </span>
    );
  if (status === 'Booked')
    return (
      <span className="tag tag-teal">
        <Icon name="calendar" />
        Booked
      </span>
    );
  return (
    <span className="tag tag-attention">
      <Icon name="referral" />
      Referred
    </span>
  );
}

/** Sticky in-page section links that track the section in view. */
export function SectionNav({ sections, label }: { sections: { id: string; label: string }[]; label: string }) {
  const [active, setActive] = useState(sections[0].id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-90px 0px -65% 0px' },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [sections]);
  return (
    <nav className="section-nav" aria-label={label}>
      <ul>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function readFile(file: File): Promise<string | undefined> {
  if (!file.type.startsWith('image/') || file.size > 2_500_000) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => resolve(undefined);
    r.readAsDataURL(file);
  });
}

export function InsuranceCard({ ins, name }: { ins: Insurance; name?: string }) {
  return (
    <div className="ins-card">
      <div className="ins-card-top">
        <strong>{ins.carrier}</strong>
        <span>{ins.primary ? 'Primary' : 'Secondary'}</span>
      </div>
      <p className="ins-plan">{ins.plan}</p>
      <dl>
        <div>
          <dt>Member</dt>
          <dd>{name ?? ins.subscriber}</dd>
        </div>
        <div>
          <dt>Member ID</dt>
          <dd className="tabular">{ins.memberId}</dd>
        </div>
        <div>
          <dt>Group</dt>
          <dd className="tabular">{ins.groupNumber}</dd>
        </div>
        {ins.copay && (
          <div>
            <dt>Copay</dt>
            <dd>{ins.copay}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

export function Records() {
  useTitle('My Records');
  const { patient, refresh } = usePatient();
  const dir = useDirectory();
  const toast = useToast();
  const { hash } = useLocation();
  const data = useAsync(
    () =>
      Promise.all([
        provider.listVisitSummaries(patient.id),
        provider.listReferrals({ patientId: patient.id }),
        provider.listDocuments(patient.id),
        provider.listImaging(patient.id),
      ]),
    [patient.id],
  );
  const [summaryId, setSummaryId] = useState<string | null>(null);
  const [scan, setScan] = useState<ImagingStudy | null>(null);
  const [editIns, setEditIns] = useState<Insurance | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState<PatientDocument['category']>('Medical history');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (hash && data.data) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
  }, [hash, data.data]);

  if (data.loading && !data.data) return <Loading lines={8} />;
  const [summaries = [], referrals = [], documents = [], imaging = []] = data.data ?? [];
  const summary = summaries.find((s) => s.id === summaryId);

  async function upload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    const preview = await readFile(file);
    const doc = await provider.addDocument({ patientId: patient.id, name: file.name, category, addedBy: 'You', sizeKb: Math.max(1, Math.round(file.size / 1024)), mime: file.type || 'application/octet-stream', previewDataUrl: preview });
    data.setData(([s, r, d, i] = [[], [], [], []]) => [s, r, [doc, ...d], i]);
    setUploading(false);
    toast(`Added ${file.name} to your records.`);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function removeDoc(doc: PatientDocument) {
    await provider.removeDocument(doc.id);
    data.setData(([s, r, d, i] = [[], [], [], []]) => [s, r, d.filter((x) => x.id !== doc.id), i]);
    toast(`Removed ${doc.name}.`);
  }

  function pickFile(cat: PatientDocument['category']) {
    setCategory(cat);
    requestAnimationFrame(() => fileRef.current?.click());
  }

  return (
    <>
      <PageHead title="My Records" lede="Your visit summaries, referrals, medicines, history and insurance, in one place. Your care team sees the same record." />
      <input ref={fileRef} type="file" className="visually-hidden" accept="image/*,.pdf" onChange={(e) => upload(e.target.files)} tabIndex={-1} aria-hidden="true" />

      <div className="records-layout">
        <SectionNav sections={SECTIONS} label="Record sections" />
        <div className="records-main">
          <section id="summaries" className="panel record-section" aria-labelledby="summaries-h">
            <h2 id="summaries-h" className="panel-title">
              Visit summaries
            </h2>
            {summaries.length === 0 ? (
              <p className="muted">After each visit, your doctor’s summary appears here.</p>
            ) : (
              <ul className="row-list">
                {summaries.map((s) => (
                  <li key={s.id}>
                    <button type="button" className="row-btn" onClick={() => setSummaryId(s.id)}>
                      <span>
                        <strong>{s.title}</strong>
                        <span className="meta">
                          {formatDate(s.date, 'full')} · {s.kind} · {dir.clinicianName(s.clinicianId)}
                        </span>
                      </span>
                      <Icon name="chevronRight" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="referrals" className="panel record-section" aria-labelledby="referrals-h">
            <h2 id="referrals-h" className="panel-title">
              Referrals
            </h2>
            <p className="panel-lede">When a doctor sends you to someone else, it stays here until it is booked and done.</p>
            {referrals.length === 0 ? (
              <p className="muted">No referrals.</p>
            ) : (
              <ul className="row-list">
                {referrals.map((r: Referral) => (
                  <li key={r.id} className="referral-row">
                    <div>
                      <p>
                        <strong>{r.toSpecialty}</strong> · {r.toName}
                      </p>
                      <p className="meta">
                        {r.reason}. From {dir.clinicianName(r.fromClinicianId)}, {formatDate(r.referredOn, 'full')}
                        {r.status === 'Referred' && r.bookBy ? `. Book by ${formatDate(r.bookBy, 'long')}` : ''}
                      </p>
                    </div>
                    <div className="referral-side">
                      <ReferralTag status={r.status} />
                      {r.status === 'Referred' && (
                        <Link className="btn btn-sm" to={`/app/appointments/book?referral=${r.id}`}>
                          Book
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="medications" className="panel record-section" aria-labelledby="medications-h">
            <h2 id="medications-h" className="panel-title">
              Medicines
            </h2>
            <ul className="row-list">
              {patient.medications.map((m) => (
                <li key={m.id} className="med-row">
                  <Icon name="pill" />
                  <div>
                    <p>
                      <strong>{m.name}</strong> {m.dose}
                      {m.status !== 'Active' && <span className={`tag ${m.status === 'Stopped' ? '' : 'tag-teal'}`}>{m.status}</span>}
                    </p>
                    <p className="meta">
                      {m.instructions}. For {m.purpose.toLowerCase()}.{m.endsOn ? ` Until ${formatDate(m.endsOn, 'short')}.` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section id="history" className="panel record-section" aria-labelledby="history-h">
            <div className="panel-head">
              <h2 id="history-h" className="panel-title">
                Health history
              </h2>
              <button type="button" className="btn btn-sm btn-quiet" onClick={() => pickFile('Medical history')} disabled={uploading}>
                <Icon name="upload" />
                Upload records
              </button>
            </div>
            <div className="history-grid">
              <div>
                <h3>Allergies</h3>
                <ul className="plain">
                  {patient.allergies.length ? patient.allergies.map((a) => <li key={a.substance}><strong>{a.substance}</strong>: {a.reaction.toLowerCase()} ({a.severity.toLowerCase()})</li>) : <li>No known allergies</li>}
                </ul>
              </div>
              <div>
                <h3>Conditions</h3>
                <ul className="plain">
                  {patient.conditions.map((c) => (
                    <li key={c.name}>
                      <strong>{c.name}</strong>, since {c.since}
                      <span className="meta"> · {c.status}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Surgeries</h3>
                <ul className="plain">
                  {patient.surgeries.length ? patient.surgeries.map((s) => <li key={s.name}><strong>{s.name}</strong>, {formatDate(s.date, 'monthYear')}</li>) : <li>None</li>}
                </ul>
              </div>
              <div>
                <h3>Family history</h3>
                <ul className="plain">
                  {patient.familyHistory.length ? patient.familyHistory.map((f) => <li key={f.relative + f.condition}><strong>{f.relative}</strong>: {f.condition}{f.note ? `, ${f.note}` : ''}</li>) : <li>Nothing recorded</li>}
                </ul>
              </div>
              <div>
                <h3>Vaccines</h3>
                <ul className="plain">
                  {patient.immunizations.map((i) => (
                    <li key={i.name}>
                      {i.name}, {formatDate(i.date, 'monthYear')}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section id="insurance" className="panel record-section" aria-labelledby="insurance-h">
            <div className="panel-head">
              <h2 id="insurance-h" className="panel-title">
                Insurance
              </h2>
              <button type="button" className="btn btn-sm btn-quiet" onClick={() => pickFile('Insurance')} disabled={uploading}>
                <Icon name="upload" />
                Upload a card photo
              </button>
            </div>
            {patient.insurance.length === 0 ? (
              <Empty icon="shield" title="No insurance on file.">
                <p>Upload a photo of the front and back of your card, and the front desk will add it.</p>
              </Empty>
            ) : (
              <div className="ins-list">
                {patient.insurance.map((ins) => (
                  <div key={ins.id} className="ins-item">
                    <InsuranceCard ins={ins} name={`${patient.firstName} ${patient.lastName}`} />
                    <p className="meta">
                      {ins.cardOnFile ? 'Card photo on file.' : 'No card photo yet.'}{' '}
                      <button type="button" className="text-btn" onClick={() => setEditIns(ins)}>
                        Edit details
                      </button>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section id="scans" className="panel record-section" aria-labelledby="scans-h">
            <h2 id="scans-h" className="panel-title">
              Scans and X-rays
            </h2>
            {imaging.length === 0 ? (
              <p className="muted">No scans yet.</p>
            ) : (
              <ul className="scan-grid">
                {imaging.map((s) => (
                  <li key={s.id}>
                    <button type="button" className="scan-tile" onClick={() => setScan(s)}>
                      <ScanImage render={s.render} />
                      <span className="scan-tile-text">
                        <strong>{s.title}</strong>
                        <span className="meta">{formatDate(s.date, 'full')}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="documents" className="panel record-section" aria-labelledby="documents-h">
            <div className="panel-head">
              <h2 id="documents-h" className="panel-title">
                Documents
              </h2>
              <button type="button" className="btn btn-sm" onClick={() => pickFile('Other')} disabled={uploading}>
                {uploading ? <span className="spinner" aria-hidden="true" /> : <Icon name="upload" />}
                Upload a document
              </button>
            </div>
            {documents.length === 0 ? (
              <p className="muted">Discharge papers, lab results and anything you upload will be listed here.</p>
            ) : (
              <ul className="row-list">
                {documents.map((d) => (
                  <li key={d.id} className="doc-row">
                    {d.previewDataUrl ? <img src={d.previewDataUrl} alt="" className="doc-thumb" /> : <Icon name={d.mime.startsWith('image/') ? 'image' : 'file'} />}
                    <div>
                      <p>
                        <strong>{d.name}</strong>
                      </p>
                      <p className="meta">
                        {d.category} · added {formatDate(d.addedOn, 'full')} by {d.addedBy} · {d.sizeKb.toLocaleString()} KB
                      </p>
                    </div>
                    {d.addedBy === 'You' && (
                      <button type="button" className="icon-btn" onClick={() => removeDoc(d)} aria-label={`Remove ${d.name}`}>
                        <Icon name="trash" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <Dialog open={!!summary} onClose={() => setSummaryId(null)} title={summary?.title ?? ''} wide>
        {summary && <VisitSummaryBody s={summary} />}
      </Dialog>

      <Dialog open={!!scan} onClose={() => setScan(null)} title={scan?.title ?? ''} wide>
        {scan && (
          <div className="scan-detail">
            <ScanImage render={scan.render} label={`LGH · ${scan.modality.toUpperCase()} · ${scan.date}`} className="scan-large" />
            <p className="meta">
              {formatDate(scan.date, 'full')} · Ordered by {scan.orderedBy} · Read by {scan.readBy}
            </p>
            <p>
              <strong>What the radiologist found:</strong> {scan.impression}
            </p>
            <p className="meta">Your doctor will go over this with you. If you have questions, send them a message.</p>
          </div>
        )}
      </Dialog>

      <EditInsurance
        ins={editIns}
        onClose={() => setEditIns(null)}
        onSave={async (ins) => {
          await provider.updateInsurance(patient.id, ins);
          refresh();
          setEditIns(null);
          toast('Insurance details saved.');
        }}
      />
    </>
  );
}

function EditInsurance({ ins, onClose, onSave }: { ins: Insurance | null; onClose: () => void; onSave: (i: Insurance) => Promise<void> }) {
  const [v, setV] = useState<Insurance | null>(ins);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setV(ins);
  }, [ins]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!v) return;
    setBusy(true);
    await onSave(v);
    setBusy(false);
  }
  return (
    <Dialog open={!!ins} onClose={onClose} title="Insurance details">
      {v && (
        <form className="dialog-form" onSubmit={submit}>
          <Field label="Insurance company">
            <input className="input" value={v.carrier} onChange={(e) => setV({ ...v, carrier: e.target.value })} />
          </Field>
          <Field label="Plan">
            <input className="input" value={v.plan} onChange={(e) => setV({ ...v, plan: e.target.value })} />
          </Field>
          <div className="form-row">
            <Field label="Member ID">
              <input className="input" value={v.memberId} onChange={(e) => setV({ ...v, memberId: e.target.value })} />
            </Field>
            <Field label="Group number">
              <input className="input" value={v.groupNumber} onChange={(e) => setV({ ...v, groupNumber: e.target.value })} />
            </Field>
          </div>
          <div className="dialog-actions">
            <button type="button" className="btn btn-quiet" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn" disabled={busy}>
              Save
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
