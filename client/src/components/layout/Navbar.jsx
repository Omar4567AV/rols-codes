import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.scss';

export default function Navbar() {
  const { isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <header className="header">
      <div className="logo">
        <Link to="/">ROLS CODES</Link>
      </div>

      <nav className="nav-links">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/shop" className="nav-link">Shop</Link>
      </nav>

      <div className="auth-section">
        {isAuthenticated ? (
          <>
            <Link to="/account" className="nav-link">My Account</Link>
            {isAdmin && <Link to="/admin" className="nav-link">Admin</Link>}
            <button onClick={logout} className="logout-btn">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}
