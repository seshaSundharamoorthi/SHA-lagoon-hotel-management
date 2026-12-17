const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(apiUrl(path), options);
  } catch {
    throw new Error("Could not reach the hotel API. Check that the backend is running and the frontend API URL is correct.");
  }

  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    throw new Error(result?.error || `The hotel API returned HTTP ${response.status}. Check the backend and API URL.`);
  }
  if (result === null) {
    throw new Error("The hotel API returned an unexpected response. Check the backend and API URL.");
  }

  return result;
}

export function getHotels(params) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined),
  );
  return request(`/api/hotels?${query}`);
}

export function getHotel(id) {
  return request(`/api/hotels/${id}`);
}

export function createHotel(formData) {
  return request("/api/hotels", { method: "POST", body: formData });
}

export function updateHotel({ id, formData }) {
  return request(`/api/hotels/${id}`, { method: "PUT", body: formData });
}

export function deleteHotel(id) {
  return request(`/api/hotels/${id}`, { method: "DELETE" });
}
