import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import HabitCard from '../components/HabitCard';

export default function Dashboard() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await api('/habits');
      setHabits(data.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // action chala kar list dobara load karte hain taaki streaks sahi dikhein
  const run = async (fn) => {
    setBusy(true);
    try {
      await fn();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCheckIn = (habit) =>
    run(() => api('/checkins', { method: 'POST', body: { habitId: habit._id } }));

  const handleUndo = (habit) =>
    run(() => api(`/checkins/${habit.todayCheckInId}`, { method: 'DELETE' }));

  const handleDelete = (habit) => {
    if (!window.confirm(`"${habit.title}" delete karni hai? Uske saare check-ins bhi hat jayenge.`)) return;
    run(() => api(`/habits/${habit._id}`, { method: 'DELETE' }));
  };

  const doneToday = habits.filter((h) => h.checkedToday).length;
  const bestStreak = habits.reduce((m, h) => Math.max(m, h.currentStreak), 0);
  const percent = habits.length ? Math.round((doneToday / habits.length) * 100) : 0;

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <>
      <div className="page-head">
        <h2>Aapki Habits</h2>
        <Link className="btn" to="/habits/new">+ Nayi habit</Link>
      </div>

      {error && <p className="error">{error}</p>}

      {habits.length > 0 && (
        <div className="card summary">
          <div>
            <strong>{doneToday}/{habits.length}</strong>
            <span>aaj poori hui</span>
          </div>
          <div>
            <strong>🔥 {bestStreak}</strong>
            <span>sabse badi current streak</span>
          </div>
          <div className="progress-wrap">
            <div className="progress"><div className="progress-bar" style={{ width: `${percent}%` }} /></div>
            <span>{percent}% aaj ka progress</span>
          </div>
        </div>
      )}

      {habits.length === 0 ? (
        <div className="card empty">
          <p>Abhi koi habit nahi hai. Pehli habit banakar streak shuru kijiye!</p>
          <Link className="btn" to="/habits/new">Habit banayein</Link>
        </div>
      ) : (
        <div className="grid">
          {habits.map((h) => (
            <HabitCard
              key={h._id}
              habit={h}
              busy={busy}
              onCheckIn={handleCheckIn}
              onUndo={handleUndo}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </>
  );
}
