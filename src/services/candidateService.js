import { apiRequest } from "./apiClient";

export async function getCandidates(page = 1, limit = 10, filters = {}) {
  const params = new URLSearchParams({ page, limit, ...filters });
  return apiRequest(`/candidates?${params}`);
}

export async function getCandidateById(candidateId) {
  const result = await apiRequest(`/candidates/${candidateId}`);
  return result.data;
}

export async function createCandidate(candidateData) {
  const result = await apiRequest("/candidates", {
    method: "POST",
    body: candidateData,
  });
  return result.data;
}

export async function getMyCandidateProfile() {
  const result = await apiRequest("/candidates/me");
  return result.data;
}

export async function saveMyCandidateProfile(profileData) {
  const result = await apiRequest("/candidates/me", {
    method: "PUT",
    body: profileData,
  });
  return result.data;
}

export async function updateCandidate(candidateId, updatedData) {
  const result = await apiRequest(`/candidates/${candidateId}`, {
    method: "PUT",
    body: updatedData,
  });
  return result.data;
}

export async function deleteCandidate(candidateId) {
  return apiRequest(`/candidates/${candidateId}`, {
    method: "DELETE",
  });
}
