const CONNECTION_SERVICE_URL =
  import.meta.env.VITE_CONNECTION_SERVICE_URL || "http://localhost:3001";

const BASE_PATH = "/api/v1/connections";

async function requestConnectionApi(path, options = {}) {
  const response = await fetch(`${CONNECTION_SERVICE_URL}${BASE_PATH}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Connection request failed.");
  }
  return data;
}

export async function getMatches(page = 1, limit = 20) {
  return requestConnectionApi(`/matches?page=${page}&limit=${limit}`);
}

export async function getReceivedRequests(page = 1, limit = 20) {
  return requestConnectionApi(
    `/requests/recieved?page=${page}&limit=${limit}`
  );
}

// status: "accepted" | "rejected" (jo bhi reviewSchema expect karta hai)
export async function reviewConnectionRequest(requestId, status) {
  return requestConnectionApi(`/review/${status}/${requestId}`, {
    method: "POST",
  });
}

// status: "interested" | "ignored" (feed se use karna ho toh)
export async function sendConnectionRequest(toUserId, status) {
  return requestConnectionApi(`/send/${status}/${toUserId}`, {
    method: "POST",
  });
}