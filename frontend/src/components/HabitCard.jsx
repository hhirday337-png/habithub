import { Link } from 'react-router-dom';

export default function HabitCard({ habit, onCheckIn, onUndo, onDelete, busy }) {
  const unit = habit.frequency === 'weekly' ? 'week' : 'day';

  return (
    <div className={`card habit ${habit.checkedToday ? 'done' : ''}`}>
      <div className="habit-head">
        <div>
          <h3>{habit.title}</h3>
          {habit.description && <p className="muted small">{habit.description}</p>}
        </div>
        <span className="badge">
          {habit.frequency === 'daily' ? 'Daily' : `${habit.target}x / week`}
        </span>
      </div>

      <div className="streaks">
        <div>
          <strong>🔥 {habit.currentStreak}</strong>
          <span>current {unit} streak</span>
        </div>
        <div>
          <strong>🏆 {habit.longestStreak}</strong>
          <span>longest {unit} streak</span>
        </div>
        <div>
          <strong>✅ {habit.totalCheckIns}</strong>
          <span>total check-ins</span>
        </div>
      </div>

      <div className="habit-actions">
        {habit.checkedToday ? (
          <>
            <span className="done-text">Aaj ho gaya ✔</span>
            <button className="btn btn-ghost" disabled={busy} onClick={() => onUndo(habit)}>Undo</button>
          </>
        ) : (
          <button className="btn" disabled={busy} onClick={() => onCheckIn(habit)}>Aaj ka check-in</button>
        )}
        <span className="spacer" />
        <Link className="btn btn-ghost" to={`/habits/${habit._id}/edit`}>Edit</Link>
        <button className="btn btn-danger" disabled={busy} onClick={() => onDelete(habit)}>Delete</button>
      </div>
    </div>
  );
}
