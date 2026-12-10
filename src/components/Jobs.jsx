import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import JobCard from "./JobCard";
import { deleteJob, getJobs } from "../services/jobService";
import { getCompanies } from "../services/companyService";
import { useAuth } from "../hooks/useAuth";

function buildJobFilters(values) {
  return {
    search: values.searchTerm.trim(),
    location: values.selectedLocation === "ALL" ? "" : values.selectedLocation,
    employmentType: values.selectedEmploymentType,
    companyId: values.selectedCompany,
    experienceMin: values.experienceMin,
    experienceMax: values.experienceMax,
    salaryMin: values.salaryMin,
    salaryMax: values.salaryMax,
    sortBy: values.sortBy,
    order: values.sortOrder,
  };
}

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
  const [selectedEmploymentType, setSelectedEmploymentType] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [experienceMin, setExperienceMin] = useState("");
  const [experienceMax, setExperienceMax] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [companies, setCompanies] = useState([]);
  const [companyError, setCompanyError] = useState("");
  const limit = 10;

  useEffect(() => {
    getCompanies()
      .then(setCompanies)
      .catch((err) => setCompanyError(err.message || "Failed to load companies."));
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchJobs() {
      try {
        setLoading(true);
        setError("");

        const filters = buildJobFilters({
          searchTerm,
          selectedLocation,
          selectedEmploymentType,
          selectedCompany,
          experienceMin,
          experienceMax,
          salaryMin,
          salaryMax,
          sortBy,
          sortOrder,
        });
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
  }, [
    currentPage,
    searchTerm,
    selectedLocation,
    selectedEmploymentType,
    selectedCompany,
    experienceMin,
    experienceMax,
    salaryMin,
    salaryMax,
    sortBy,
    sortOrder,
  ]);

  async function handleDeleteJob(jobId) {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      setDeletingJobId(jobId);
      setDeleteError("");
      await deleteJob(jobId);

      const filters = buildJobFilters({
        searchTerm,
        selectedLocation,
        selectedEmploymentType,
        selectedCompany,
        experienceMin,
        experienceMax,
        salaryMin,
        salaryMax,
        sortBy,
        sortOrder,
      });
      const response = await getJobs(currentPage, limit, filters);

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

      <label htmlFor="employment-filter">Employment type</label>
      <select
        id="employment-filter"
        value={selectedEmploymentType}
        onChange={(event) => {
          setCurrentPage(1);
          setSelectedEmploymentType(event.target.value);
        }}
      >
        <option value="">All employment types</option>
        <option value="Full-time">Full-time</option>
        <option value="Part-time">Part-time</option>
        <option value="Internship">Internship</option>
        <option value="Contract">Contract</option>
        <option value="Freelance">Freelance</option>
      </select>

      <label htmlFor="company-filter">Company</label>
      <select
        id="company-filter"
        value={selectedCompany}
        onChange={(event) => {
          setCurrentPage(1);
          setSelectedCompany(event.target.value);
        }}
      >
        <option value="">All companies</option>
        {companies.map((company) => (
          <option key={company._id} value={company._id}>
            {company.name}
          </option>
        ))}
      </select>
      {companyError && <p role="alert">{companyError}</p>}

      <div className="filter-grid">
        <div>
          <label htmlFor="experience-min-filter">Minimum experience available</label>
          <input
            id="experience-min-filter"
            type="number"
            min="0"
            max="50"
            value={experienceMin}
            onChange={(event) => {
              setCurrentPage(1);
              setExperienceMin(event.target.value);
            }}
          />
        </div>
        <div>
          <label htmlFor="experience-max-filter">Maximum experience required</label>
          <input
            id="experience-max-filter"
            type="number"
            min="0"
            max="50"
            value={experienceMax}
            onChange={(event) => {
              setCurrentPage(1);
              setExperienceMax(event.target.value);
            }}
          />
        </div>
        <div>
          <label htmlFor="salary-min-filter">Minimum salary</label>
          <input
            id="salary-min-filter"
            type="number"
            min="0"
            value={salaryMin}
            onChange={(event) => {
              setCurrentPage(1);
              setSalaryMin(event.target.value);
            }}
          />
        </div>
        <div>
          <label htmlFor="salary-max-filter">Maximum salary</label>
          <input
            id="salary-max-filter"
            type="number"
            min="0"
            value={salaryMax}
            onChange={(event) => {
              setCurrentPage(1);
              setSalaryMax(event.target.value);
            }}
          />
        </div>
      </div>

      <label htmlFor="job-sort">Sort by</label>
      <select
        id="job-sort"
        value={`${sortBy}:${sortOrder}`}
        onChange={(event) => {
          const [nextSortBy, nextOrder] = event.target.value.split(":");
          setCurrentPage(1);
          setSortBy(nextSortBy);
          setSortOrder(nextOrder);
        }}
      >
        <option value="createdAt:desc">Newest first</option>
        <option value="createdAt:asc">Oldest first</option>
        <option value="title:asc">Title A–Z</option>
        <option value="salaryMax:desc">Highest salary</option>
        <option value="salaryMin:asc">Lowest salary</option>
      </select>

      <button
        type="button"
        onClick={() => {
          setCurrentPage(1);
          setSearchTerm("");
          setSelectedLocation("ALL");
          setSelectedEmploymentType("");
          setSelectedCompany("");
          setExperienceMin("");
          setExperienceMax("");
          setSalaryMin("");
          setSalaryMax("");
          setSortBy("createdAt");
          setSortOrder("desc");
        }}
      >
        Clear filters
      </button>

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
