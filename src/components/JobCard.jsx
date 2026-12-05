
import { Link } from "react-router-dom";

function JobCard({ job, onDelete, deleting }) {
    const userData = localStorage.getItem("careerconnect_user");
  const user = userData ? JSON.parse(userData) : null;

  const canManageJobs =
    user && ["recruiter", "admin"].includes(user.role);
  return (
    <div className="job-card">
      <h2>{job.title}</h2>
      <p>Company: {job.companyId?.name || "N/A"}</p>
      <p>Location: {job.location}</p>
      <p>
  Experience: {job.experienceMin ?? "N/A"} -{" "}
  {job.experienceMax ?? "N/A"} years
</p>

<p>
  Salary: {job.salaryMin != null && job.salaryMax != null
    ? `${new Intl.NumberFormat("en-IN").format(job.salaryMin)} - ${new Intl.NumberFormat("en-IN").format(job.salaryMax)} INR`
    : "Not specified"}
</p>

      <Link to={`/jobs/${job._id}`}>
        View Details
      </Link>

      {" | "}

            {canManageJobs && (
        <>
          {" | "}
          <Link to={`/jobs/${job._id}/edit`}>
            Edit Job
          </Link>

          {" | "}

          <button
            type="button"
            disabled={deleting}
            onClick={() => onDelete(job._id)}
          >
            {deleting ? "Deleting..." : "Delete Job"}
          </button>
        </>
      )}
    </div>
  );
}

export default JobCard;
