import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSavedJobs, removeSavedJob } from "../services/savedJobService";

function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyJobId, setBusyJobId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getSavedJobs()
      .then((result) => {
        if (active) setSavedJobs(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Failed to load saved jobs.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleRemove(jobId) {
    try {
      setBusyJobId(jobId);
      setError("");
      await removeSavedJob(jobId);
      setSavedJobs((current) =>
        current.filter((savedJob) => String(savedJob.jobId) !== jobId)
      );
    } catch (removeError) {
      setError(removeError.message || "Failed to remove saved job.");
    } finally {
      setBusyJobId("");
    }
  }

  return (
    <main>
      <h1>Saved jobs</h1>
      {error && <p role="alert">{error}</p>}
      {loading ? (
        <p role="status">Loading saved jobs...</p>
      ) : savedJobs.length === 0 ? (
        <p>No saved jobs yet. <Link to="/jobs">Browse jobs</Link>.</p>
      ) : (
        <ul className="record-list">
          {savedJobs.map((savedJob) => {
            const jobId = String(savedJob.jobId);
            return (
              <li key={savedJob._id}>
                {savedJob.job ? (
                  <>
                    <Link to={`/jobs/${savedJob.job._id}`}>
                      {savedJob.job.title}
                    </Link>
                    {" — "}
                    {savedJob.job.companyId?.name || "Company unavailable"}
                  </>
                ) : (
                  <span>This job is no longer available.</span>
                )}
                <button
                  type="button"
                  disabled={busyJobId === jobId}
                  onClick={() => handleRemove(jobId)}
                >
                  {busyJobId === jobId ? "Removing..." : "Remove"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

export default SavedJobs;
