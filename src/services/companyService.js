
import API_BASE_URL from "../config/api";

export async function getCompanies() {
  const response = await fetch(`${API_BASE_URL}/companies`);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch companies.");
  }

  return result.data;
}
