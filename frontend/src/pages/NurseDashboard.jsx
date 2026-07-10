import { useState } from 'react';
import { api } from '../api';

export default function NurseDashboard() {
  const [form, setForm] = useState({
    specialization: '',
    experience_years: '',
    hourly_rate: '',
    bio: '',
    is_available: true
  });
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    try {
      await api.updateNurseProfile(form);
      setMessage('Profile updated.');
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="card">
      <h2>My Nurse Profile</h2>
      {message && <p className="info">{message}</p>}
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Specialization (e.g. Elder Care, Post-op Care)"
          value={form.specialization}
          onChange={(e) => setForm({ ...form, specialization: e.target.value })}
        />
        <input
          type="number"
          placeholder="Years of experience"
          value={form.experience_years}
          onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
        />
        <input
          type="number"
          placeholder="Hourly rate (₹)"
          value={form.hourly_rate}
          onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })}
        />
        <textarea
          placeholder="Short bio"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
        />
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={form.is_available}
            onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
          />
          Available for new bookings
        </label>
        <button type="submit">Save Profile</button>
      </form>
    </div>
  );
}
