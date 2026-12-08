import API_BASE_URL from "../config/api";

function clearStoredSession() {
  localStorage.removeItem("careerconnect_token");
  localStorage.removeItem("careerconnect_user");

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("careerconnect:unauthorized"));
  }
}

export async function apiRequest(path, options = {}) {
  const baseUrl = API_BASE_URL?.trim().replace(/\/+$/, "");

  if (!baseUrl) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  const { auth = true, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers || {});
  const token = auth ? localStorage.getItem("careerconnect_token") : null;
  headers.set("Accept", "application/json");

  if (
    fetchOptions.body !== undefined &&
    !(fetchOptions.body instanceof FormData) &&
    typeof fetchOptions.body !== "string"
  ) {
    headers.set("Content-Type", "application/json");
    fetchOptions.body = JSON.stringify(fetchOptions.body);
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response;

  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...fetchOptions,
      headers,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Unable to reach the CareerConnect API. The service may be starting; please try again.",
      { cause: error }
    );
  }

  const responseText = await response.text();
  let result = null;

  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      result = null;
    }
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      auth &&
      localStorage.getItem("careerconnect_token") === token
    ) {
      clearStoredSession();
    } else if (
      response.status === 403 &&
      token &&
      localStorage.getItem("careerconnect_token") === token &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(new Event("careerconnect:forbidden"));
    }

    const message =
      result?.message ||
      `The API returned an unexpected response (HTTP ${response.status}).`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (responseText && result === null) {
    throw new Error("The API returned an invalid response.");
  }

  return result;
}
