import { useEffect, useState } from "react";
import {
  getApplications,
  updateApplicationStatus,
} from "../services/applicationService";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingApplicationId, setUpdatingApplicationId] = useState(null);
const [updateError, setUpdateError] = useState("");

  useEffect(() => {
    async function loadApplications() {
      try {
        const data = await getApplications();
        setApplications(data);
      } catch (err) {
        setError(err.message || "Failed to load applications.");
      } finally {
        setLoading(false);
      }
    }

    loadApplications();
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
      {applications.length === 0 ? (
        <p>No applications found.</p>
      ) : (
        <div>
          <p>Total Applications: {applications.length}</p>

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
                    {application.candidateId?.name || "N/A"}
                  </td>
                  <td>
                    {application.jobId?.title || "N/A"}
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
        </div>
      )}
    </div>
  );
}

export default Applications;