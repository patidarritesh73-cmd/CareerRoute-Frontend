
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function Home() {
  const { user } = useAuth();
  const canManageRecords =
    user && ["recruiter", "admin"].includes(user.role);

  return (
    <div className="home-page">
      <section className="hero">
        <h1>Welcome to CareerConnect</h1>

        <p>
          Manage job opportunities and candidates in one place.
        </p>

        <div className="home-actions">
          <Link to="/jobs">Explore Jobs</Link>
          {user?.role === "candidate" && (
            <>
              {" | "}
              <Link to="/candidate">My Dashboard</Link>
              {" | "}
              <Link to="/saved-jobs">Saved Jobs</Link>
            </>
          )}
          {canManageRecords && (
            <>
              {" | "}
              <Link to="/candidates">Manage Candidates</Link>
              {" | "}
              <Link to="/dashboard">Dashboard</Link>
            </>
          )}
        </div>
      </section>

      <section className="home-features">
        <h2>What You Can Do</h2>

        <ul>
          <li>Browse jobs with search, filters, sorting, and pagination.</li>
          <li>Save opportunities and submit candidate applications.</li>
          <li>Track application status from your candidate dashboard.</li>
          <li>Recruiters manage owned jobs and review their applications.</li>
        </ul>
      </section>
    </div>
  );
}

export default Home;

