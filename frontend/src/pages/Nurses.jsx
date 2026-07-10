import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Nurses() {
  const [nurses, setNurses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    service_type: 'General Care',
    scheduled_at: '',
    duration_hours: 2,
    address: '',
    notes: ''
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.getNurses().then(setNurses).catch(() => setMessage('Could not load nurses'));
  }, []);

  async function handleBook(e) {
    e.preventDefault();
    setMessage('');
    try {
      await api.createBooking({ ...form, nurse_id: selected.id });
      setMessage(`Booking request sent to ${selected.name}.`);
      setSelected(null);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div>
      <h2>Available Nurses & Caregivers</h2>
      {message && <p className="info">{message}</p>}
      <div className="grid">
        {nurses.map((n) => (
          <div key={n.id} className="nurse-card">
            <h3>{n.name}</h3>
            <p>{n.specialization} • {n.experience_years} yrs experience</p>
            <p>₹{n.hourly_rate}/hr</p>
            <p className={n.is_available ? 'available' : 'unavailable'}>
              {n.is_available ? 'Available' : 'Not available'}
            </p>
            {n.bio && <p className="bio">{n.bio}</p>}
            <button disabled={!n.is_available} onClick={() => setSelected(n)}>
              Book Now
            </button>
          </div>
        ))}
        {nurses.length === 0 && <p>No nurses registered yet.</p>}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Book {selected.name}</h3>
            <form onSubmit={handleBook}>
              <input
                placeholder="Service type (e.g. Post-surgery care)"
                value={form.service_type}
                onChange={(e) => setForm({ ...form, service_type: e.target.value })}
                required
              />
              <input
                type="datetime-local"
                value={form.scheduled_at}
                onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
                required
              />
              <input
                type="number"
                min="1"
                step="0.5"
                placeholder="Duration (hours)"
                value={form.duration_hours}
                onChange={(e) => setForm({ ...form, duration_hours: e.target.value })}
                required
              />
              <input
                placeholder="Home address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                required
              />
              <textarea
                placeholder="Notes for the nurse (optional)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
              <div className="modal-actions">
                <button type="submit">Confirm Booking</button>
                <button type="button" onClick={() => setSelected(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
