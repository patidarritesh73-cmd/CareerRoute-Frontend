import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import JobCard from "./JobCard";
import { deleteJob, getJobs } from "../services/jobService";
import { useAuth } from "../hooks/useAuth";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const { user } = useAuth();
  const canManageJobs = user && ["recruiter", "admin"].includes(user.role);
  const [totalJobs, setTotalJobs] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingJobId, setDeletingJobId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("ALL");
  const limit = 10;

  useEffect(() => {
    let active = true;

    async function fetchJobs() {
      try {
        setLoading(true);
        setError("");

        const filters = {
          search: searchTerm.trim(),
          location: selectedLocation === "ALL" ? "" : selectedLocation,
        };
        const response = await getJobs(currentPage, limit, filters);

        if (active) {
          setJobs(response.data);
          setTotalJobs(response.total);
          setTotalPages(response.pagination.totalPages);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load jobs.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchJobs();

    return () => {
      active = false;
    };
  }, [currentPage, searchTerm, selectedLocation]);

  async function handleDeleteJob(jobId) {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      setDeletingJobId(jobId);
      setDeleteError("");
      await deleteJob(jobId);

      const response = await getJobs(currentPage, limit, {
        search: searchTerm.trim(),
        location: selectedLocation === "ALL" ? "" : selectedLocation,
      });

      if (response.data.length === 0 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        setJobs(response.data);
        setTotalJobs(response.total);
        setTotalPages(response.pagination.totalPages);
      }
    } catch (err) {
      setDeleteError(err.message || "Failed to delete job.");
    } finally {
      setDeletingJobId(null);
    }
  }

  return (
    <div>
      <h1>Available Jobs</h1>

      {canManageJobs && (
  <Link to="/jobs/new">
    + Add Job
  </Link>
)}

       {loading && <p>Loading jobs...</p>}

{error && <p role="alert">{error}</p>}

      <input
        type="text"
        aria-label="Search jobs"
        placeholder="Search by job title or company..."
        value={searchTerm}
        onChange={(event) => {
          setCurrentPage(1);
          setSearchTerm(event.target.value);
        }}
      />

      <select
        aria-label="Filter jobs by location"
        value={selectedLocation}
        onChange={(event) => {
          setCurrentPage(1);
          setSelectedLocation(event.target.value);
        }}
      >
        <option value="ALL">All Locations</option>
        <option value="Bhopal">Bhopal</option>
        <option value="Indore">Indore</option>
        <option value="Remote">Remote</option>
      </select>

      <p>Jobs found: {totalJobs}</p>
      {deleteError && <p role="alert">{deleteError}</p>}

      {!loading && !error && jobs.length === 0 ? (
        <p>No jobs found.</p>
      ) : (
        jobs.map((job) => (
          <JobCard
            key={job._id}
            job={job}
            onDelete={handleDeleteJob}
            deleting={deletingJobId === job._id}
          />
        ))
      )}
      <div>
        <button
          type="button"
          onClick={() => setCurrentPage((page) => page - 1)}
          disabled={currentPage === 1 || loading || totalPages === 0}
        >
          Previous
        </button>

        <span>
          {" "}Page {currentPage} of {totalPages}{" "}
        </span>

        <button
          type="button"
          onClick={() => setCurrentPage((page) => page + 1)}
          disabled={currentPage >= totalPages || loading || totalPages === 0}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Jobs;
