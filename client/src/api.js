const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "The request could not be completed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function getCapsule() {
  const response = await fetch(API_BASE + "/api/capsule");
  return parseResponse(response);
}

export async function sealCapsule(form) {
  const response = await fetch(API_BASE + "/api/capsule", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(form),
  });
  return parseResponse(response);
}

