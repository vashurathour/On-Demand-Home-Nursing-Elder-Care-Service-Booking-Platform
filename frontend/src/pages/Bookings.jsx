import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Bookings({ user }) {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  function load() {
    api.myBookings().then(setBookings).catch((e) => setError(e.message));
  }

  useEffect(load, []);

  async function updateStatus(id, status) {
    try {
      await api.updateBookingStatus(id, status);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <h2>My Bookings</h2>
      {error && <p className="error">{error}</p>}
      <div className="bookings-list">
        {bookings.map((b) => (
          <div key={b.id} className={`booking-row status-${b.status}`}>
            <div>
              <strong>{b.service_type}</strong>
              <p>{new Date(b.scheduled_at).toLocaleString()} • {b.duration_hours}h</p>
              <p>{user.role === 'patient' ? `Nurse: ${b.nurse_name}` : `Patient: ${b.patient_name}`}</p>
              <p>{b.address}</p>
              {b.notes && <p className="bio">Note: {b.notes}</p>}
            </div>
            <div className="booking-actions">
              <span className="status-badge">{b.status}</span>
              {user.role === 'nurse' && b.status === 'pending' && (
                <>
                  <button onClick={() => updateStatus(b.id, 'accepted')}>Accept</button>
                  <button onClick={() => updateStatus(b.id, 'rejected')}>Reject</button>
                </>
              )}
              {user.role === 'nurse' && b.status === 'accepted' && (
                <button onClick={() => updateStatus(b.id, 'completed')}>Mark Completed</button>
              )}
              {user.role === 'patient' && ['pending', 'accepted'].includes(b.status) && (
                <button onClick={() => updateStatus(b.id, 'cancelled')}>Cancel</button>
              )}
            </div>
          </div>
        ))}
        {bookings.length === 0 && <p>No bookings yet.</p>}
      </div>
    </div>
  );
}
