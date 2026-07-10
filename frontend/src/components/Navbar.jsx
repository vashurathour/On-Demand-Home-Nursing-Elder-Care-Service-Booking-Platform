import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">CareAtHome</Link>
      <div className="nav-links">
        {!user && <Link to="/login">Login</Link>}
        {!user && <Link to="/register">Register</Link>}
        {user && user.role === 'patient' && <Link to="/nurses">Find a Nurse</Link>}
        {user && <Link to="/bookings">My Bookings</Link>}
        {user && user.role === 'nurse' && <Link to="/dashboard">My Profile</Link>}
        {user && (
          <button className="link-btn" onClick={logout}>
            Logout ({user.name})
          </button>
        )}
      </div>
    </nav>
  );
}
