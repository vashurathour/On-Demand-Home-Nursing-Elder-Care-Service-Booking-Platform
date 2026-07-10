import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Nurses from './pages/Nurses';
import Bookings from './pages/Bookings';
import NurseDashboard from './pages/NurseDashboard';

function Protected({ user, children }) {
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  return (
    <div className="app">
      <Navbar user={user} setUser={setUser} />
      <main className="container">
        <Routes>
          <Route
            path="/"
            element={<Navigate to={user ? (user.role === 'nurse' ? '/dashboard' : '/nurses') : '/login'} replace />}
          />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />
          <Route
            path="/nurses"
            element={
              <Protected user={user}>
                <Nurses />
              </Protected>
            }
          />
          <Route
            path="/bookings"
            element={
              <Protected user={user}>
                <Bookings user={user} />
              </Protected>
            }
          />
          <Route
            path="/dashboard"
            element={
              <Protected user={user}>
                <NurseDashboard />
              </Protected>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
