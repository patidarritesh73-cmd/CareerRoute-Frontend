
import { apiRequest } from "./apiClient";

export async function createApplication(applicationData) {
  return apiRequest("/applications", {
    method: "POST",
    auth: false,
    body: applicationData,
  });
}

export async function getApplications() {
  const result = await apiRequest("/applications");
  return result.data;
}

export async function updateApplicationStatus(applicationId, status) {
  const result = await apiRequest(`/applications/${applicationId}`, {
    method: "PATCH",
    body: { status },
  });
  return result.data;
}