
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getJobById } from "../services/jobService";

function JobDetails() {
  const { jobId } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadJob() {
      setLoading(true);
      setError("");
      setJob(null);

      try {
        const data = await getJobById(jobId);

        if (isActive) {
          setJob(data);
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || "Failed to load job.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadJob();

    return () => {
      isActive = false;
    };
  }, [jobId]);

  if (loading) {
    return <p>Loading job details...</p>;
  }

  if (error) {
    return (
      <div>
        <p>{error}</p>
        <Link to="/jobs">Back to Jobs</Link>
      </div>
    );
  }

  if (!job) {
  return (
    <div>
      <p>Job not found.</p>
      <Link to="/jobs">Back to Jobs</Link>
    </div>
  );
}

  return (
    <div className="job-details">
      <h1>{job.title}</h1>

      <p>Company: {job.companyId?.name || "N/A"}</p>
      <p>Location: {job.location}</p>
      <p>Employment Type: {job.employmentType}</p>
      <p>
  Experience: {job.experienceMin ?? "N/A"} -{" "}
  {job.experienceMax ?? "N/A"} years
</p>
      <p>
  Salary:{" "}
  {job.salaryMin != null && job.salaryMax != null
    ? `${new Intl.NumberFormat("en-IN").format(job.salaryMin)} - ${new Intl.NumberFormat("en-IN").format(job.salaryMax)} INR per year`
    : "Not specified"}
</p>
      <p>Skills: {job.skills?.join(", ")}</p>
      <p>Description: {job.description}</p>

      {job.status === "Open" ? (
        <section
          className="application-unavailable"
          aria-labelledby="application-unavailable-title"
        >
          <h2 id="application-unavailable-title">
            Online applications temporarily unavailable
          </h2>
          <p role="status">
            Online applications are temporarily unavailable. No application has
            been submitted. Please check back later.
          </p>
        </section>
      ) : (
        <p>This job is no longer accepting applications.</p>
      )}

      <p>
        <Link to="/jobs">Back to Jobs</Link>
      </p>
    </div>
  );
}

export default JobDetails;
