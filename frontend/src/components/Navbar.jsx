import { Award, Leaf, LogIn, LogOut } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();
  const dashboardPath = user?.role === 'manager' ? '/manager' : '/student';
  const dashboardLabel = user?.role === 'manager' ? 'Manager Dashboard' : 'Student Dashboard';

  function logout() {
    onLogout();
    navigate('/');
  }

  return (
    <header className="site-header">
      <div className="navbar page-shell">
        <Link className="brand" to="/" aria-label="MessSave home">
          <span className="brand-mark"><Leaf size={21} strokeWidth={2.5} /></span>
          <span className="brand-copy">
            <strong>MessSave</strong>
            <span>Smart Hostel Dining</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          {user && <NavLink to={dashboardPath}>{dashboardLabel}</NavLink>}
        </nav>

        <div className="navbar-actions">
          <NavLink className="nav-home-link" to="/" end>Home</NavLink>
          {user?.role === 'student' && (
            <span className="points-pill">
              <Award size={16} />
              <span>{user.rewardPoints || 0} pts</span>
            </span>
          )}
          {user ? (
            <button className="button button-outline button-small" onClick={logout} type="button">
              <LogOut size={16} />
              Log out
            </button>
          ) : (
            <Link className="button button-dark button-small" to="/login">
              <LogIn size={16} />
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
