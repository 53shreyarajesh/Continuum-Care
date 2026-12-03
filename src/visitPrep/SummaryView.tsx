import { Icon } from '../components/Icon';
import type { PrepSummary } from '../providers';

/** The organized summary a clinician reads. The patient sees the same view before sending. */
export function SummaryView({ summary, firstName }: { summary: PrepSummary; firstName?: string }) {
  const who = firstName ?? 'The patient';
  return (
    <div className="summary">
      {summary.attention.length > 0 && (
        <section className="summary-attention" aria-label="Needs attention first">
          <p className="summary-attention-title">
            <Icon name="flag" size={20} />
            Look at first
          </p>
          <ul>
            {summary.attention.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
      )}

      <dl className="summary-list">
        {summary.overall && (
          <div>
            <dt>Since last visit</dt>
            <dd>{summary.overall}</dd>
          </div>
        )}
        <div>
          <dt>Symptoms</dt>
          <dd>{summary.symptoms.length ? summary.symptoms.join(', ') : 'None of the listed symptoms'}</dd>
        </div>
        <div>
          <dt>Pain</dt>
          <dd>
            {summary.pain.length ? (
              <ul className="pain-bars">
                {summary.pain.map((p) => (
                  <li key={p.area}>
                    <span className="pain-area">{p.area}</span>
                    <span className="pain-bar" aria-hidden="true">
                      <i style={{ width: `${p.score * 10}%` }} className={p.score >= 7 ? 'high' : undefined} />
                    </span>
                    <span className="tabular pain-score">{p.score} / 10</span>
                  </li>
                ))}
              </ul>
            ) : (
              'No pain'
            )}
          </dd>
        </div>
        {summary.details.length > 0 && (
          <div>
            <dt>Follow-up answers</dt>
            <dd>
              <ul className="summary-bullets">
                {summary.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        <div>
          <dt>Medicines</dt>
          <dd>
            {summary.medications.length ? (
              <ul className="summary-bullets">
                {summary.medications.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            ) : (
              'No medicines listed'
            )}
          </dd>
        </div>
        {summary.topics.length > 0 && (
          <div>
            <dt>Would like to talk about</dt>
            <dd>
              <ul className="summary-bullets">
                {summary.topics.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {summary.ownWords && (
          <div>
            <dt>In {firstName ? `${who}’s` : 'their'} own words</dt>
            <dd>
              <blockquote className="own-words">{summary.ownWords}</blockquote>
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
