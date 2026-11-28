import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">🔥 HabitHub</NavLink>
        <nav>
          {user ? (
            <>
              <NavLink to="/" end>Dashboard</NavLink>
              <NavLink to="/reports">Reports</NavLink>
              {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
              <span className="user-chip">{user.name}</span>
              <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
