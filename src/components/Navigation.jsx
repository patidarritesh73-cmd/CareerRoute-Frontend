
import { NavLink, useNavigate } from "react-router-dom";
import "./Navigation.css";

function Navigation() {
  const navigate = useNavigate();

const token = localStorage.getItem("careerconnect_token");
const userData = localStorage.getItem("careerconnect_user");

function handleLogout() {
  localStorage.removeItem("careerconnect_token");
  localStorage.removeItem("careerconnect_user");

  navigate("/login");
}
  return (
    <nav className="navbar">
      <NavLink to="/" end className="nav-link">
        Home
      </NavLink>

      <NavLink to="/dashboard" className="nav-link">
        Dashboard
      </NavLink>

      <NavLink to="/jobs" className="nav-link">
        Jobs
      </NavLink>

      <NavLink to="/candidates" className="nav-link">
        Candidates
      </NavLink>

      {token && userData ? (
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
