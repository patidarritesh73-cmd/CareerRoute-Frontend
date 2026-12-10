import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboardStats } from "../services/dashboardService";
import { useAuth } from "../hooks/useAuth";

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboardStats()
      .then((result) => {
        if (active) setStats(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Failed to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <p role="status">Loading dashboard...</p>;

  return (
    <main>
      <h1>{user?.role === "admin" ? "Admin dashboard" : "Recruiter dashboard"}</h1>
      {error && <p role="alert">{error}</p>}
      {stats && (
        <>
          <div className="dashboard-stats">
            <div className="stat-card">
              <h2>Total jobs</h2>
              <p>{stats.totalJobs}</p>
            </div>
            <div className="stat-card">
              <h2>Open jobs</h2>
              <p>{stats.activeJobs}</p>
            </div>
            <div className="stat-card">
              <h2>Applications received</h2>
              <p>{stats.totalApplications}</p>
            </div>
            {Object.entries(stats.applicationsByStatus || {}).map(
              ([status, count]) => (
                <div className="stat-card" key={status}>
                  <h2>{status}</h2>
                  <p>{count}</p>
                </div>
              )
            )}
          </div>
          <div className="dashboard-links">
            <h2>Quick actions</h2>
            <Link to="/jobs/new">Create a job</Link>
            <Link to="/jobs">Manage jobs</Link>
            <Link to="/applications">Review applications</Link>
          </div>
          <section>
            <h2>Recent applications</h2>
            {!stats.recentApplications?.length ? (
              <p>No applications have been received for your jobs.</p>
            ) : (
              <ul className="record-list">
                {stats.recentApplications.map((application) => (
                  <li key={application._id}>
                    {application.candidateId?.name || "Candidate unavailable"}
                    {" applied to "}
                    {application.jobId ? (
                      <Link to={`/jobs/${application.jobId._id}`}>
                        {application.jobId.title}
                      </Link>
                    ) : (
                      "a job that is no longer available"
                    )}
                    {" · "}
                    {application.status}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default Dashboard;
