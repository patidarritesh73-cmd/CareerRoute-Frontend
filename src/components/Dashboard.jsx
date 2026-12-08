import { useEffect, useState } from "react";
import { getJobs } from "../services/jobService";
import { getCandidates } from "../services/candidateService";
import { Link } from "react-router-dom";
function Dashboard() {
const [totalJobs, setTotalJobs] = useState(0);
const [totalCandidates, setTotalCandidates] = useState(0);
const [loading, setLoading] = useState(true);
const [jobsError, setJobsError] = useState("");
const [candidatesError, setCandidatesError] = useState("");

useEffect(() => {
  async function loadDashboard() {
    const [jobsResult, candidatesResult] = await Promise.allSettled([
      getJobs(),
      getCandidates(),
    ]);

    if (jobsResult.status === "fulfilled") {
      setTotalJobs(jobsResult.value.total);
    } else {
      setJobsError(jobsResult.reason.message || "Failed to load job totals.");
    }

    if (candidatesResult.status === "fulfilled") {
      setTotalCandidates(candidatesResult.value.total);
    } else {
      setCandidatesError(
        candidatesResult.reason.message || "Failed to load candidate totals."
      );
    }

    setLoading(false);
  }

  loadDashboard();
}, []);

  return (
  <div>
    <h1>Dashboard</h1>

    {loading ? (
      <p role="status">Loading dashboard...</p>
    ) : (
      <>
        {jobsError && <p role="alert">Jobs: {jobsError}</p>}
        {candidatesError && <p role="alert">Candidates: {candidatesError}</p>}
        <div className="dashboard-stats">
          <div className="stat-card">
            <h2>Total Jobs</h2>
            <p>{jobsError ? "Unavailable" : totalJobs}</p>
          </div>

          <div className="stat-card">
            <h2>Total Candidates</h2>
            <p>{candidatesError ? "Unavailable" : totalCandidates}</p>
          </div>
        </div>
        
        <div className="dashboard-links">
  <h2>Quick Actions</h2>

  <Link to="/jobs">View Jobs</Link>
  {" | "}
  <Link to="/candidates">View Candidates</Link>
</div>
      </>
    )}
  </div>
);
}

export default Dashboard;
