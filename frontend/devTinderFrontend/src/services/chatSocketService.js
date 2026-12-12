import { io } from "socket.io-client";

const CHAT_SERVICE_URL =
  import.meta.env.VITE_CHAT_SERVICE_URL || "http://localhost:3003";

let socketInstance = null;




export function getChatSocket() {
  if (!socketInstance) {
    socketInstance = io(CHAT_SERVICE_URL, {
      withCredentials: true,
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  }
  return socketInstance;
}

export function disconnectChatSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}

export async function sendMessageApi(targetUserId, { message, clientTempId } = {}) {
  const url = `${CHAT_SERVICE_URL}/api/v1/chat/${encodeURIComponent(
    targetUserId
  )}/messages`;

  const res = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || "Failed to send message");
  }

  const saved = data?.data;
  return {
    ...data,
    data: saved
      ? {
          ...saved,
          ...(clientTempId ? { clientTempId } : {}),
        }
      : saved,
  };
}

export async function fetchConversationMessages(
  targetUserId,
  { page = 1, limit = 50 } = {}
) {
  const url = `${CHAT_SERVICE_URL}/api/v1/chat/${encodeURIComponent(
    targetUserId
  )}/messages?page=${page}&limit=${limit}`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || "Failed to fetch message history");
  }

  return data;
}