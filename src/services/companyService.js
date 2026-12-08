
import { apiRequest } from "./apiClient";

export async function getCompanies() {
  const result = await apiRequest("/companies");
  return result.data;
}
