
import { apiRequest } from "./apiClient";

export async function createApplication(applicationData) {
  return apiRequest("/applications", {
    method: "POST",
    body: applicationData,
  });
}

export async function getMyApplications(page = 1, limit = 10) {
  const result = await apiRequest(
    `/applications/mine?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`
  );
  return result;
}

export async function getApplications(filters = {}) {
  const params = new URLSearchParams({
    page: String(filters.page || 1),
    limit: String(filters.limit || 25),
    jobId: filters.jobId || "",
    status: filters.status || "",
    search: filters.search || "",
  });
  return apiRequest(`/applications?${params}`);
}

export async function updateApplicationStatus(applicationId, status) {
  const result = await apiRequest(`/applications/${applicationId}`, {
    method: "PATCH",
    body: { status },
  });
  return result.data;
}