import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/boards" className="brand">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          <span>Mood Board</span>
        </NavLink>

        <nav className="nav-links" aria-label="Primary">
          <NavLink
            to="/boards"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Boards
          </NavLink>
          <NavLink
            to="/search"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Explore Art
          </NavLink>
        </nav>

        <div className="nav-right">
          {user?.email && (
            <span className="user-pill" title={user.email}>
              {user.email}
            </span>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
