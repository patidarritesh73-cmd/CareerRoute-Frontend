import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createApplication } from "../services/applicationService";
import { getMyCandidateProfile } from "../services/candidateService";
import { getJobById } from "../services/jobService";

function ApplyForJob() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getJobById(jobId), getMyCandidateProfile()])
      .then(([nextJob, nextProfile]) => {
        if (active) {
          setJob(nextJob);
          setProfile(nextProfile);
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Unable to load application details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [jobId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      setSubmitting(true);
      await createApplication({ jobId });
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError.message || "Application could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p role="status">Loading application details...</p>;
  if (error && !job) {
    return (
      <main>
        <p role="alert">{error}</p>
        <Link to="/jobs">Back to jobs</Link>
      </main>
    );
  }

  return (
    <main>
      <h1>Apply for {job?.title || "this job"}</h1>
      {submitted ? (
        <section role="status">
          <h2>Application submitted</h2>
          <p>Your application was saved successfully.</p>
          <Link to="/candidate">View application history</Link>
        </section>
      ) : !profile ? (
        <section>
          {error && <p role="alert">{error}</p>}
          <p>Complete your candidate profile before applying.</p>
          <Link to="/candidate">Complete profile</Link>
        </section>
      ) : (
        <>
          {error && <p role="alert">{error}</p>}
          <section className="job-details">
            <h2>Review your application</h2>
            <p><strong>Job:</strong> {job?.title}</p>
            <p><strong>Company:</strong> {job?.companyId?.name || "N/A"}</p>
            <p><strong>Applicant:</strong> {profile.name}</p>
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Location:</strong> {profile.location}</p>
            {job?.status !== "Open" && (
              <p role="alert">This job is no longer accepting applications.</p>
            )}
            <form onSubmit={handleSubmit}>
              <button
                type="submit"
                disabled={submitting || job?.status !== "Open"}
              >
                {submitting ? "Submitting..." : "Submit application"}
              </button>
            </form>
          </section>
        </>
      )}
      <p><button type="button" onClick={() => navigate(`/jobs/${jobId}`)}>Back to job</button></p>
    </main>
  );
}

export default ApplyForJob;
