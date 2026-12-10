import { apiRequest } from "./apiClient";

export async function getDashboardStats() {
  const result = await apiRequest("/dashboard");
  return result.data;
}
