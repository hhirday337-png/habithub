import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Reports() {
  const [type, setType] = useState('weekly');
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api(`/reports/${type}`)
      .then((data) => { setReport(data); setError(''); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [type]);

  const maxCount = report ? Math.max(1, ...report.perDay.map((d) => d.count)) : 1;

  return (
    <>
      <div className="page-head">
        <h2>Progress Report</h2>
        <div className="tabs">
          <button className={type === 'weekly' ? 'tab active' : 'tab'} onClick={() => setType('weekly')}>Weekly (7 din)</button>
          <button className={type === 'monthly' ? 'tab active' : 'tab'} onClick={() => setType('monthly')}>Monthly (30 din)</button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}

      {report && !loading && (
        <>
          <div className="card summary">
            <div><strong>{report.summary.overallPercent}%</strong><span>overall completion</span></div>
            <div><strong>{report.summary.totalCompleted}/{report.summary.totalExpected}</strong><span>check-ins (hua / expected)</span></div>
            <div><strong>{report.summary.totalHabits}</strong><span>active habits</span></div>
          </div>

          <div className="card">
            <h3>Habit-wise completion</h3>
            {report.habits.length === 0 && <p className="muted">Koi active habit nahi hai.</p>}
            {report.habits.map((h) => (
              <div className="report-row" key={h.habitId}>
                <div className="report-title">
                  <span>{h.title}</span>
                  <span className="muted small">{h.completed}/{h.expected} • {h.completionPercent}%</span>
                </div>
                <div className="progress"><div className="progress-bar" style={{ width: `${h.completionPercent}%` }} /></div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3>Din-wise check-ins</h3>
            <div className="bars">
              {report.perDay.map((d) => (
                <div className="bar-col" key={d.date} title={`${d.date}: ${d.count}`}>
                  <div className="bar" style={{ height: `${(d.count / maxCount) * 100}%` }} />
                  {report.perDay.length <= 7 && <span className="small muted">{d.date.slice(5)}</span>}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
