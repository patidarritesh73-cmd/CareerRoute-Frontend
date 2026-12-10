import { apiRequest } from "./apiClient";

export async function getSavedJobs() {
  const result = await apiRequest("/saved-jobs");
  return result.data;
}

export async function saveJob(jobId) {
  const result = await apiRequest("/saved-jobs", {
    method: "POST",
    body: { jobId },
  });
  return result.data;
}

export async function removeSavedJob(jobId) {
  return apiRequest(`/saved-jobs/${encodeURIComponent(jobId)}`, {
    method: "DELETE",
  });
}
