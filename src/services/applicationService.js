
import API_BASE_URL from "../config/api";

function getAuthHeaders() {
  const token = localStorage.getItem("careerconnect_token");

  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function createApplication(applicationData) {
  const response = await fetch(`${API_BASE_URL}/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(applicationData),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to create application."
    );
  }

  return result.data;
}
export async function getApplications() {
  const response = await fetch(`${API_BASE_URL}/applications`, {
  headers: getAuthHeaders(),
});
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to fetch applications."
    );
  }

  return result.data;
}
export async function updateApplicationStatus(applicationId, status) {
  const token = localStorage.getItem("careerconnect_token");

  const response = await fetch(
    `${API_BASE_URL}/applications/${applicationId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to update application status."
    );
  }

  return result.data;
}