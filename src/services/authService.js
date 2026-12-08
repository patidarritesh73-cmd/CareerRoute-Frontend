
import { apiRequest } from "./apiClient";

export async function registerUser(userData) {
  return apiRequest("/auth/register", {
    method: "POST",
    auth: false,
    body: userData,
  });
}

export async function loginUser(credentials) {
  return apiRequest("/auth/login", {
    method: "POST",
    auth: false,
    body: credentials,
  });
}

export async function getCurrentUser() {
  const result = await apiRequest("/auth/me");
  return result.data;
}
