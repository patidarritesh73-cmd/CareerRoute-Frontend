
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createJob } from "../services/jobService";
import { getCompanies } from "../services/companyService";
function AddJob() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
  title: "",
  companyId: "",
  location: "",
  employmentType: "Full-time",
  experienceMin: "",
  experienceMax: "",
  salaryMin: "",
  salaryMax: "",
  skills: "",
  description: "",
});

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
const [companiesLoading, setCompaniesLoading] = useState(true);
const [companyError, setCompanyError] = useState("");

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
      !formData.experienceMin ||
!formData.experienceMax ||
      !formData.description.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }
const experienceMin = Number(formData.experienceMin);
const experienceMax = Number(formData.experienceMax);

if (
  !Number.isFinite(experienceMin) ||
  !Number.isFinite(experienceMax) ||
  experienceMin < 0 ||
  experienceMax < experienceMin ||
  experienceMax > 50
) {
  setError("Please enter a valid experience range (0 to 50 years).");
  return;
}
const salaryMin = Number(formData.salaryMin);
const salaryMax = Number(formData.salaryMax);

if (
  !formData.salaryMin ||
  !formData.salaryMax ||
  !Number.isFinite(salaryMin) ||
  !Number.isFinite(salaryMax) ||
  salaryMin < 0 ||
  salaryMax < salaryMin
) {
  setError("Please enter a valid salary range.");
  return;
}


   const jobData = {
  title: formData.title.trim(),
  companyId: formData.companyId,
  location: formData.location.trim(),
  employmentType: formData.employmentType,

  experienceMin,
  experienceMax,

  salaryMin,
  salaryMax,

  skills: formData.skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean),

    description: formData.description.trim(),
};
    setLoading(true);

    try {
      await createJob(jobData);
      navigate("/jobs");
    } catch (err) {
      setError(err.message || "Failed to create job.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Add New Job</h1>
      <p>Enter the details of the job opening.</p>

      {error && <p role="alert">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="title">Job Title *</label>
        <input
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
        />

       <label htmlFor="companyId">Company *</label>

<select
  id="companyId"
  name="companyId"
  value={formData.companyId}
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

{!companiesLoading && companies.length === 0 && (
  <p>No companies available. Please add a company first.</p>
)}

        <label htmlFor="location">Location *</label>
        <input
          id="location"
          name="location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <label htmlFor="employmentType">Employment Type</label>
        <select
          id="employmentType"
          name="employmentType"
          value={formData.employmentType}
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
  min="1"
  value={formData.salaryMin}
  onChange={handleChange}
  required
/>

<label htmlFor="salaryMax">Maximum Salary (INR per year) *</label>
<input
  id="salaryMax"
  name="salaryMax"
  type="number"
  min="1"
  value={formData.salaryMax}
  onChange={handleChange}
  required
/>

        <label htmlFor="skills">Skills</label>
        <input
          id="skills"
          name="skills"
          value={formData.skills}
          onChange={handleChange}
          placeholder="React, JavaScript, CSS"
        />

        <label htmlFor="description">Job Description *</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="5"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Saving Job..." : "Add Job"}
        </button>
      </form>

      <p>
        <Link to="/jobs">Cancel and return to Jobs</Link>
      </p>
    </main>
  );
}

export default AddJob;
