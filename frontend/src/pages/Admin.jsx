import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/activity').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading...</p>;

  const { totals, users } = data;
  const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '—');

  return (
    <>
      <h2>Admin: Overall Activity</h2>
      <div className="card summary">
        <div><strong>{totals.totalUsers}</strong><span>users</span></div>
        <div><strong>{totals.totalHabits}</strong><span>habits</span></div>
        <div><strong>{totals.totalCheckIns}</strong><span>total check-ins</span></div>
        <div><strong>{totals.checkInsLast7Days}</strong><span>pichle 7 din ke check-ins</span></div>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Role</th><th>Habits</th><th>Check-ins</th><th>Last check-in</th><th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.userId}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td><span className="badge">{u.role}</span></td>
                <td>{u.totalHabits}</td>
                <td>{u.totalCheckIns}</td>
                <td>{fmt(u.lastCheckIn)}</td>
                <td>{fmt(u.joinedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
