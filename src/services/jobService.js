import { apiRequest } from "./apiClient";

export async function getJobs(page = 1, limit = 10, filters = {}) {
  const params = new URLSearchParams({ page, limit, ...filters });
  return apiRequest(`/jobs?${params}`);
}

export async function getJobById(jobId) {
  const result = await apiRequest(`/jobs/${jobId}`);
  return result.data;
}

export async function createJob(jobData) {
  const result = await apiRequest("/jobs", {
    method: "POST",
    body: jobData,
  });
  return result.data;
}

export async function updateJob(jobId, updatedData) {
  const result = await apiRequest(`/jobs/${jobId}`, {
    method: "PUT",
    body: updatedData,
  });
  return result.data;
}

export async function deleteJob(jobId) {
  return apiRequest(`/jobs/${jobId}`, { method: "DELETE" });
}
