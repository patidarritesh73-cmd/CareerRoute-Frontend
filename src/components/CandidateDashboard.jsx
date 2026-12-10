import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMyCandidateProfile,
  saveMyCandidateProfile,
} from "../services/candidateService";
import { getMyApplications } from "../services/applicationService";
import { getSavedJobs } from "../services/savedJobService";
import { useAuth } from "../hooks/useAuth";

const emptyProfile = {
  phone: "",
  location: "",
  experience: "0",
  skills: "",
};

function CandidateDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState(emptyProfile);
  const [applications, setApplications] = useState([]);
  const [applicationTotal, setApplicationTotal] = useState(0);
  const [statusCounts, setStatusCounts] = useState({});
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const [profileResult, applicationResult, savedResult] =
        await Promise.allSettled([
          getMyCandidateProfile(),
          getMyApplications(),
          getSavedJobs(),
        ]);

      if (!active) return;

      if (profileResult.status === "fulfilled") {
        const nextProfile = profileResult.value;
        setProfile(nextProfile);
        if (nextProfile) {
          setFormData({
            phone: nextProfile.phone || "",
            location: nextProfile.location || "",
            experience: String(nextProfile.experience ?? 0),
            skills: (nextProfile.skills || []).join(", "),
          });
        }
      } else {
        setError(profileResult.reason.message || "Failed to load your profile.");
      }

      if (applicationResult.status === "fulfilled") {
        setApplications(applicationResult.value.data || []);
        setApplicationTotal(applicationResult.value.total || 0);
        setStatusCounts(applicationResult.value.statusCounts || {});
      } else {
        setError((current) =>
          current ||
          applicationResult.reason.message ||
          "Failed to load your applications."
        );
      }

      if (savedResult.status === "fulfilled") {
        setSavedJobs(savedResult.value);
      } else {
        setError((current) =>
          current ||
          savedResult.reason.message ||
          "Failed to load saved jobs."
        );
      }

      setLoading(false);
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    const experience = Number(formData.experience);
    if (
      !formData.location.trim() ||
      !Number.isFinite(experience) ||
      experience < 0 ||
      experience > 50
    ) {
      setError("Enter a location and experience between 0 and 50 years.");
      return;
    }

    try {
      setSaving(true);
      const nextProfile = await saveMyCandidateProfile({
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        experience,
        skills: formData.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
      setProfile(nextProfile);
      setNotice("Profile saved.");
    } catch (saveError) {
      setError(saveError.message || "Failed to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p role="status">Loading your dashboard...</p>;

  return (
    <main className="candidate-dashboard">
      <h1>Candidate dashboard</h1>
      <p>Welcome, {user?.name || "Candidate"}.</p>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}

      <section aria-labelledby="profile-title">
        <h2 id="profile-title">Your profile</h2>
        <p>
          {profile
            ? "Keep your details current before applying."
            : "Complete your profile before submitting an application."}
        </p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="candidate-name">Full name</label>
          <input id="candidate-name" value={user?.name || ""} readOnly />
          <label htmlFor="candidate-email">Email</label>
          <input id="candidate-email" type="email" value={user?.email || ""} readOnly />
          <label htmlFor="candidate-phone">Phone</label>
          <input
            id="candidate-phone"
            value={formData.phone}
            onChange={(event) =>
              setFormData({ ...formData, phone: event.target.value })
            }
            maxLength={40}
          />
          <label htmlFor="candidate-location">Location</label>
          <input
            id="candidate-location"
            value={formData.location}
            onChange={(event) =>
              setFormData({ ...formData, location: event.target.value })
            }
            maxLength={120}
            required
          />
          <label htmlFor="candidate-experience">Experience (years)</label>
          <input
            id="candidate-experience"
            type="number"
            min="0"
            max="50"
            step="0.5"
            value={formData.experience}
            onChange={(event) =>
              setFormData({ ...formData, experience: event.target.value })
            }
            required
          />
          <label htmlFor="candidate-skills">Skills (comma-separated)</label>
          <input
            id="candidate-skills"
            value={formData.skills}
            onChange={(event) =>
              setFormData({ ...formData, skills: event.target.value })
            }
            placeholder="React, Node.js"
          />
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : profile ? "Save profile" : "Create profile"}
          </button>
        </form>
      </section>

      <section aria-labelledby="application-summary-title">
        <h2 id="application-summary-title">Application summary</h2>
        <div className="dashboard-stats">
          <div className="stat-card">
            <h3>Total applications</h3>
            <p>{applicationTotal}</p>
          </div>
          {["Applied", "Shortlisted", "Interview", "Hired", "Rejected"].map(
            (status) => (
              <div className="stat-card" key={status}>
                <h3>{status}</h3>
                <p>{statusCounts[status] || 0}</p>
              </div>
            )
          )}
        </div>
        <h3>Recent applications</h3>
        {applications.length === 0 ? (
          <p>No applications yet. <Link to="/jobs">Browse open jobs</Link>.</p>
        ) : (
          <ul className="record-list">
            {applications.map((application) => (
              <li key={application._id}>
                {application.jobId ? (
                  <Link to={`/jobs/${application.jobId._id}`}>
                    {application.jobId.title}
                  </Link>
                ) : (
                  "Job no longer available"
                )}
                {" — "}
                {application.jobId?.companyId?.name || "Company unavailable"}
                {" · "}
                {application.status}
                {" · "}
                {application.appliedAt
                  ? new Date(application.appliedAt).toLocaleDateString()
                  : "Date unavailable"}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="saved-jobs-title">
        <h2 id="saved-jobs-title">Saved jobs ({savedJobs.length})</h2>
        {savedJobs.length === 0 ? (
          <p>No saved jobs yet. Save a job from its details page.</p>
        ) : (
          <ul className="record-list">
            {savedJobs.slice(0, 5).map((savedJob) => (
              <li key={savedJob._id}>
                {savedJob.job ? (
                  <Link to={`/jobs/${savedJob.job._id}`}>
                    {savedJob.job.title}
                  </Link>
                ) : (
                  "A saved job is no longer available"
                )}
              </li>
            ))}
          </ul>
        )}
        <Link to="/saved-jobs">View all saved jobs</Link>
      </section>
    </main>
  );
}

export default CandidateDashboard;
