import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PageHead } from '../app/AppShell';
import { Icon } from '../components/Icon';
import { ChoiceGroup, Empty, Loading, initials, useTitle } from '../components/ui';
import { ageFrom, daysFromToday, formatDate } from '../lib/dates';
import { useAsync } from '../lib/useAsync';
import { provider } from '../providers';
import { fullName, useProvider } from './ProviderLayout';

type Show = 'all' | 'prep' | 'flagged';

export function Patients() {
  useTitle('My Records');
  const { clinician, patients, tick } = useProvider();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const show = (params.get('show') as Show) || 'all';
  const extra = useAsync(
    () =>
      Promise.all([
        provider.listAppointments({ clinicianId: clinician.id }),
        provider.listPreps({ clinicianId: clinician.id }),
        provider.listCheckIns({ clinicianId: clinician.id, flaggedOnly: true }),
      ]),
    [clinician.id, tick],
  );

  const set = (k: string, v: string) =>
    setParams(
      (p) => {
        if (v) p.set(k, v);
        else p.delete(k);
        return p;
      },
      { replace: true },
    );

  const rows = useMemo(() => {
    const [appts = [], preps = [], flagged = []] = extra.data ?? [];
    const term = q.trim().toLowerCase();
    return patients
      .map((p) => {
        const next = appts.find((a) => a.patientId === p.id && a.status === 'Scheduled' && daysFromToday(a.start) >= 0);
        return {
          p,
          next,
          prep: preps.some((x) => x.patientId === p.id && !x.reviewedAt),
          flagged: flagged.some((c) => c.patientId === p.id && !c.reviewedAt),
        };
      })
      .filter(({ p, prep, flagged }) => {
        if (show === 'prep' && !prep) return false;
        if (show === 'flagged' && !flagged) return false;
        if (!term) return true;
        return [fullName(p), p.firstName, p.lastName, p.mrn, p.summary].some((s) => s.toLowerCase().includes(term));
      })
      .sort((a, b) => a.p.lastName.localeCompare(b.p.lastName));
  }, [patients, extra.data, q, show]);

  return (
    <>
      <PageHead title="My Records" lede={`${patients.length} patients who see you at ${clinician.department}. Search by name, record number or condition.`} />

      <div className="patient-tools">
        <label className="search">
          <Icon name="search" />
          <span className="visually-hidden">Search patients</span>
          <input className="input" type="search" placeholder="Search patients" value={q} onChange={(e) => set('q', e.target.value)} autoComplete="off" />
        </label>
        <ChoiceGroup<Show>
          legend={<span className="visually-hidden">Show</span>}
          name="show"
          options={[
            { value: 'all', label: 'All patients' },
            { value: 'prep', label: 'Visit prep to read' },
            { value: 'flagged', label: 'Flagged check-in' },
          ]}
          value={show}
          onChange={(v) => set('show', v === 'all' ? '' : v)}
          className="patient-filter"
        />
      </div>

      <section className="panel patient-panel" aria-label="Patients">
        {!extra.data && extra.loading ? (
          <Loading lines={8} />
        ) : rows.length === 0 ? (
          <Empty icon="search" title={q ? `No patients match “${q}”.` : 'No patients here.'}>
            <p>Check the spelling, or search by record number.</p>
          </Empty>
        ) : (
          <>
            <p className="meta patient-count" role="status">
              {rows.length === patients.length ? `${rows.length} patients` : `${rows.length} of ${patients.length} patients`}
            </p>
            <ul className="patient-list">
              {rows.map(({ p, next, prep, flagged }) => (
                <li key={p.id}>
                  <Link className="patient-row" to={`/provider/patients/${p.id}`}>
                    <span className="avatar avatar-sm" aria-hidden="true">
                      {initials(fullName(p))}
                    </span>
                    <span className="patient-name">
                      <strong>
                        {p.lastName}, {p.preferredName ?? p.firstName}
                      </strong>
                      <span className="meta">
                        {ageFrom(p.dateOfBirth)}, {p.sex.toLowerCase()} · {p.mrn}
                      </span>
                    </span>
                    <span className="patient-summary">{p.summary}</span>
                    <span className="patient-next meta">{next ? `Next ${formatDate(next.start, 'medium')}` : 'No visit booked'}</span>
                    <span className="patient-flags">
                      {flagged && (
                        <span className="tag tag-attention">
                          <Icon name="alert" />
                          Check-in
                        </span>
                      )}
                      {prep && (
                        <span className="tag tag-teal">
                          <Icon name="prep" />
                          Prep
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
