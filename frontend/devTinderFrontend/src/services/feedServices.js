

const FEED_SERVICE_URL =
  import.meta.env.VITE_FEED_SERVICE_URL ||
  "http://localhost:3002";

const CONNECTION_SERVICE_URL = import.meta.env.VITE_CONNECTION_SERVICE_URL  || 'http://localhost:3001';

export async function fetchFeedUsers({ page = 1, limit = 10 } = {}) {
  const response = await fetch(
    `${FEED_SERVICE_URL}/api/v1/feed?page=${page}&limit=${limit}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to load developer feed.");
  }
  return data?.users || data?.data || data?.feed || [];
}

export async function sendConnectionAction({ status, toUserId }) {
  const response = await fetch(
    `${CONNECTION_SERVICE_URL}/api/v1/connections/send/${status}/${toUserId}`,
    {
      method: "POST",
      credentials: "include",
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Could not process action.");
  }
  return data;
}