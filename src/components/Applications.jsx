import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getApplications,
  updateApplicationStatus,
} from "../services/applicationService";
import { getJobs } from "../services/jobService";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingApplicationId, setUpdatingApplicationId] = useState(null);
  const [updateError, setUpdateError] = useState("");
  const [selectedJobId, setSelectedJobId] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let active = true;

    async function loadApplications() {
      try {
        setLoading(true);
        setError("");
        const result = await getApplications({
          page,
          limit: 25,
          jobId: selectedJobId,
          status: selectedStatus,
          search,
        });
        if (active) {
          setApplications(result.data);
          setTotal(result.total);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load applications.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadApplications();

    return () => {
      active = false;
    };
  }, [page, selectedJobId, selectedStatus, search]);

  useEffect(() => {
    let active = true;
    getJobs(1, 100)
      .then((result) => {
        if (active) setJobs(result.data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load job filters.");
      });
    return () => {
      active = false;
    };
  }, []);
   
  async function handleStatusChange(applicationId, newStatus) {
    try {
      setUpdatingApplicationId(applicationId);
      setUpdateError("");

      const updatedApplication = await updateApplicationStatus(
        applicationId,
        newStatus
      );

      setApplications((currentApplications) =>
        currentApplications.map((application) =>
          application._id === applicationId
            ? { ...application, status: updatedApplication.status }
            : application
        )
      );
    } catch (err) {
      setUpdateError(err.message || "Failed to update application status.");
    } finally {
      setUpdatingApplicationId(null);
    }
  }

  if (loading) return <p>Loading applications...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1>Applications</h1>
      {updateError && <p role="alert">{updateError}</p>}
      <div className="filter-grid">
        <div>
          <label htmlFor="application-job-filter">Filter by job</label>
          <select
            id="application-job-filter"
            value={selectedJobId}
            onChange={(event) => {
              setPage(1);
              setSelectedJobId(event.target.value);
            }}
          >
            <option value="">All jobs</option>
            {jobs.map((job) => (
              <option key={job._id} value={job._id}>{job.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="application-status-filter">Filter by status</label>
          <select
            id="application-status-filter"
            value={selectedStatus}
            onChange={(event) => {
              setPage(1);
              setSelectedStatus(event.target.value);
            }}
          >
            <option value="">All statuses</option>
            {["Applied", "Shortlisted", "Interview", "Hired", "Rejected"].map(
              (status) => <option key={status} value={status}>{status}</option>
            )}
          </select>
        </div>
        <div>
          <label htmlFor="candidate-search">Search candidates</label>
          <input
            id="candidate-search"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Name or email"
          />
        </div>
      </div>
      {applications.length === 0 ? (
        <p>No applications match these filters.</p>
      ) : (
        <div>
          <p>Total Applications: {total}</p>

          <table>
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Job</th>
                <th>Applied Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {applications.map((application) => (
                <tr key={application._id}>
                  <td>
                    {application.candidateId ? (
                      <Link to={`/candidates/${application.candidateId._id}`}>
                        {application.candidateId.name || "N/A"}
                      </Link>
                    ) : "N/A"}
                  </td>
                  <td>
                    {application.jobId ? (
                      <Link to={`/jobs/${application.jobId._id}`}>
                        {application.jobId.title || "N/A"}
                      </Link>
                    ) : "N/A"}
                  </td>
                  <td>
                    {application.appliedAt
                      ? new Date(application.appliedAt).toLocaleDateString("en-IN")
                      : "N/A"}
                  </td>
                 <td>
  <select
    value={application.status}
    disabled={updatingApplicationId === application._id}
    onChange={(event) =>
      handleStatusChange(application._id, event.target.value)
    }
  >
    <option value="Applied">Applied</option>
    <option value="Shortlisted">Shortlisted</option>
    <option value="Interview">Interview</option>
    <option value="Hired">Hired</option>
    <option value="Rejected">Rejected</option>
  </select>

  {updatingApplicationId === application._id && (
    <span> Updating...</span>
  )}
</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pagination-controls">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || loading}
            >
              Previous
            </button>
            <span>Page {page} of {totalPages || 1}</span>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={page >= totalPages || loading}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Applications;