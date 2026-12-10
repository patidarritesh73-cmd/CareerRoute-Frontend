
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./Navigation.css";

function Navigation() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

function handleLogout() {
  logout();
  navigate("/login");
}
  return (
    <nav className="navbar">
      <NavLink to="/" end className="nav-link">
        Home
      </NavLink>

      <NavLink to="/jobs" className="nav-link">
        Jobs
      </NavLink>

      {user && ["recruiter", "admin"].includes(user.role) && (
        <>
          <NavLink to="/dashboard" className="nav-link">
            Dashboard
          </NavLink>

          <NavLink to="/candidates" className="nav-link">
            Candidates
          </NavLink>

          <NavLink to="/applications" className="nav-link">
            Applications
          </NavLink>
        </>
      )}

      {user?.role === "candidate" && (
        <>
          <NavLink to="/candidate" className="nav-link">
            My dashboard
          </NavLink>
          <NavLink to="/saved-jobs" className="nav-link">
            Saved jobs
          </NavLink>
        </>
      )}

      {user ? (
  <button
    type="button"
    className="nav-link"
    onClick={handleLogout}
  >
    Logout
  </button>
) : (
  <>
    <NavLink to="/login" className="nav-link">
      Login
    </NavLink>

    <NavLink to="/register" className="nav-link">
      Register
    </NavLink>
  </>
)}
    </nav>
  );
}

export default Navigation;
