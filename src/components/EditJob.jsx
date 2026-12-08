
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getJobById, updateJob } from "../services/jobService";
import { getCompanies } from "../services/companyService";

function EditJob() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [companies, setCompanies] = useState([]);
const [companiesLoading, setCompaniesLoading] = useState(true);
const [companyError, setCompanyError] = useState("");

  useEffect(() => {
    async function fetchJob() {
      try {
        setLoading(true);
        setError("");

        const job = await getJobById(jobId);
        setFormData({
  title: job.title || "",
  companyId: job.companyId?._id || job.companyId || "",
  location: job.location || "",
  employmentType: job.employmentType || "Full-time",
  experienceMin: job.experienceMin ?? "",
  experienceMax: job.experienceMax ?? "",
  salaryMin: job.salaryMin ?? "",
  salaryMax: job.salaryMax ?? "",
  skills: Array.isArray(job.skills)
    ? job.skills.join(", ")
    : "",
  description: job.description || "",
});
      } catch (err) {
        setError(err.message || "Failed to load job.");
      } finally {
        setLoading(false);
      }
    }

    fetchJob();
  }, [jobId]);
  
  useEffect(() => {
  async function loadCompanies() {
    try {
      const data = await getCompanies();
      setCompanies(data);
    } catch (err) {
      setCompanyError(err.message || "Failed to load companies.");
    } finally {
      setCompaniesLoading(false);
    }
  }

  loadCompanies();
}, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }
    async function handleSubmit(event) {
  event.preventDefault();
  setError("");

  if (
    !formData.title.trim() ||
    !formData.companyId ||
    !formData.location.trim() ||
    formData.experienceMin === "" ||
    formData.experienceMax === "" ||
    formData.salaryMin === "" ||
    formData.salaryMax === "" ||
    !formData.description.trim()
  ) {
    setError("Please fill in all required fields.");
    return;
  }

  const experienceMin = Number(formData.experienceMin);
  const experienceMax = Number(formData.experienceMax);
  const salaryMin = Number(formData.salaryMin);
  const salaryMax = Number(formData.salaryMax);

  if (
    !Number.isFinite(experienceMin) ||
    !Number.isFinite(experienceMax) ||
    experienceMin < 0 ||
    experienceMax < experienceMin ||
    experienceMax > 50
  ) {
    setError("Please enter a valid experience range.");
    return;
  }

  if (
    !Number.isFinite(salaryMin) ||
    !Number.isFinite(salaryMax) ||
    salaryMin < 0 ||
    salaryMax < salaryMin
  ) {
    setError("Please enter a valid salary range.");
    return;
  }

  const updatedData = {
    title: formData.title.trim(),
    companyId: formData.companyId,
    location: formData.location.trim(),
    employmentType: formData.employmentType,
    experienceMin,
    experienceMax,
    salaryMin,
    salaryMax,
    skills: String(formData.skills || "")
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
    description: formData.description.trim(),
  };

  try {
    setSaving(true);
    await updateJob(jobId, updatedData);
    navigate("/jobs");
  } catch (err) {
    setError(err.message || "Failed to update job.");
  } finally {
    setSaving(false);
  }
}

  if (loading) {
    return <p>Loading job details...</p>;
  }

  if (error && !formData) {
    return (
      <div>
        <p role="alert">{error}</p>
        <Link to="/jobs">Back to Jobs</Link>
      </div>
    );
  }

  if (!formData) {
    return <p>Job not found.</p>;
  }



  return (
    <main>
      <h1>Edit Job</h1>
     {error && <p role="alert">{error}</p>}
     <form onSubmit={handleSubmit}>
        <label htmlFor="title">Job Title</label>
        <input
          id="title"
          name="title"
          value={formData.title || ""}
          onChange={handleChange}
          required
        />

        <label htmlFor="companyId">Company *</label>

<select
  id="companyId"
  name="companyId"
  value={formData.companyId || ""}
  onChange={handleChange}
  required
  disabled={companiesLoading || companies.length === 0}
>
  <option value="">
    {companiesLoading ? "Loading companies..." : "Select Company"}
  </option>

  {companies.map((company) => (
    <option key={company._id} value={company._id}>
      {company.name}
    </option>
  ))}
</select>

{companyError && <p role="alert">{companyError}</p>}

        <label htmlFor="location">Location</label>
        <input
          id="location"
          name="location"
          value={formData.location || ""}
          onChange={handleChange}
          required
        />

        <label htmlFor="employmentType">Employment Type</label>
        <select
          id="employmentType"
          name="employmentType"
          value={formData.employmentType || "Full-time"}
          onChange={handleChange}
        >
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
          <option value="Freelance">Freelance</option>
        </select>

        <label htmlFor="experienceMin">Minimum Experience (years) *</label>
<input
  id="experienceMin"
  name="experienceMin"
  type="number"
  min="0"
  max="50"
  step="0.5"
  value={formData.experienceMin}
  onChange={handleChange}
  required
/>

<label htmlFor="experienceMax">Maximum Experience (years) *</label>
<input
  id="experienceMax"
  name="experienceMax"
  type="number"
  min="0"
  max="50"
  step="0.5"
  value={formData.experienceMax}
  onChange={handleChange}
  required
/>

       <label htmlFor="salaryMin">Minimum Salary (INR per year) *</label>
<input
  id="salaryMin"
  name="salaryMin"
  type="number"
  min="0"
  value={formData.salaryMin}
  onChange={handleChange}
  required
/>

<label htmlFor="salaryMax">Maximum Salary (INR per year) *</label>
<input
  id="salaryMax"
  name="salaryMax"
  type="number"
  min="0"
  value={formData.salaryMax}
  onChange={handleChange}
  required
/>

        <label htmlFor="skills">Skills</label>
        <input
          id="skills"
          name="skills"
          value={formData.skills || ""}
          onChange={handleChange}
          placeholder="React, JavaScript, CSS"
        />

        <label htmlFor="description">Job Description</label>
        <textarea
          id="description"
          name="description"
          rows="5"
          value={formData.description || ""}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={saving}>
  {saving ? "Saving Changes..." : "Save Changes"}
</button>
      </form>

      <p>
        <Link to="/jobs">Cancel and return to Jobs</Link>
      </p>
    </main>
  );
}

export default EditJob;
