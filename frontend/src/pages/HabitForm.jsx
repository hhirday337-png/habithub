import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../api';

const empty = { title: '', description: '', frequency: 'daily', target: 3 };

// Create aur Edit dono ke liye ek hi form (URL me :id ho to edit)
export default function HabitForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    api(`/habits/${id}`)
      .then((res) => {
        const h = res.data;
        setForm({ title: h.title, description: h.description || '', frequency: h.frequency, target: h.target });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const body = {
        title: form.title,
        description: form.description,
        frequency: form.frequency,
        target: form.frequency === 'daily' ? 7 : Number(form.target),
      };
      await api(id ? `/habits/${id}` : '/habits', { method: id ? 'PUT' : 'POST', body });
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <div className="card auth-card">
      <h2>{id ? 'Habit edit karein' : 'Nayi habit'}</h2>
      <form onSubmit={handleSubmit}>
        <label>Title
          <input name="title" value={form.title} onChange={handleChange} required minLength={2} maxLength={80}
                 placeholder="jaise: Subah 30 min walk" />
        </label>
        <label>Description (optional)
          <textarea name="description" rows={2} value={form.description} onChange={handleChange} maxLength={300} />
        </label>
        <label>Frequency
          <select name="frequency" value={form.frequency} onChange={handleChange}>
            <option value="daily">Daily (roz)</option>
            <option value="weekly">Weekly (hafte me kuch din)</option>
          </select>
        </label>
        {form.frequency === 'weekly' && (
          <label>Target: hafte me kitne din?
            <input name="target" type="number" min={1} max={7} value={form.target} onChange={handleChange} required />
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button className="btn" disabled={submitting}>{submitting ? 'Save ho raha hai...' : 'Save'}</button>
          <Link className="btn btn-ghost" to="/">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
