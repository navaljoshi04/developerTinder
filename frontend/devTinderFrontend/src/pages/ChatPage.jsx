import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiSend, FiMessageSquare, FiWifi, FiWifiOff } from "react-icons/fi";
import AppLayout from "../components/layouts/AppLayout";
import DeveloperAvatar from "../components/common/DeveloperAvatar";
import { useAuth } from "../hooks/useAuth";
import { getMatches } from "../services/connectionServices";
import {
  fetchConversationMessages,
  sendMessageApi,
  getChatSocket
} from "../services/chatSocketService";


function resolvePeerUser(matchItem, currentUserId) {
  const from = matchItem?.fromUserId;
  const to = matchItem?.toUserId;
  const fromId = (from?._id || from?.id || "").toString();
  const toId = (to?._id || to?.id || "").toString();
  const me = (currentUserId || "").toString();

  if (me && fromId === me) return to;
  if (me && toId === me) return from;
  return from || to;
}

function mergeMessages(existing = [], incomingList = []) {
  const map = new Map();
  for (const m of existing) {
    const key = m._id || m.clientTempId;
    if (key) map.set(key, m);
  }
  for (const m of incomingList) {
    if (m.clientTempId && map.has(m.clientTempId)) {
      map.delete(m.clientTempId);
    }
    const key = m._id || m.clientTempId;
    if (key) map.set(key, m);
  }
  return Array.from(map.values());
}

export default function ChatPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentUserId = user?._id || user?.id || "";

  const [matches, setMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(
    () => searchParams.get("userId") || ""
  );

  const [connected, setConnected] = useState(false);
  const [roomError, setRoomError] = useState("");
  const [messagesByPeer, setMessagesByPeer] = useState({});
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);

  // 1. Matches load karna aur default / query peer select karna
  useEffect(() => {
    let active = true;
    async function fetchMatchesList() {
      setLoadingMatches(true);
      try {
        const res = await getMatches();
        const rawList = Array.isArray(res)
          ? res
          : res?.matches || res?.connections || res?.data || [];

        const peers = rawList
          .map((item) => resolvePeerUser(item, currentUserId))
          .filter((p) => p && (p._id || p.id));

        if (!active) return;
        setMatches(peers);

        const paramId = searchParams.get("userId");
        if (paramId && peers.some((p) => (p._id || p.id) === paramId)) {
          setSelectedUserId(paramId);
        } else if (peers.length > 0) {
          const firstId = peers[0]._id || peers[0].id;
          setSelectedUserId((prev) => prev || firstId);
          if (!paramId) {
            setSearchParams({ userId: firstId }, { replace: true });
          }
        }
      } catch (err) {
        if (active) {
          setRoomError(err?.message || "Failed to load matches.");
        }
      } finally {
        if (active) setLoadingMatches(false);
      }
    }

    fetchMatchesList();
    return () => {
      active = false;
    };
  }, [currentUserId]);

  const activePeer = useMemo(
    () => matches.find((m) => (m._id || m.id) === selectedUserId) || null,
    [matches, selectedUserId]
  );

  const activeMessages = useMemo(
    () => messagesByPeer[selectedUserId] || [],
    [messagesByPeer, selectedUserId]
  );

  // 2. Socket connection + incoming 'new_message' listener
  useEffect(() => {
    const socket = getChatSocket();

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onConnectError = (err) => {
      setConnected(false);
      setRoomError(err?.message || "Socket connection failed.");
    };

    const onNewMessage = (incoming) => {
      const senderId = (incoming?.senderId || "").toString();
      const receiverId = (incoming?.receiverId || "").toString();
      const me = currentUserId.toString();
      const peerKey = senderId === me ? receiverId : senderId;

      if (!peerKey) return;

      setMessagesByPeer((prev) => ({
        ...prev,
        [peerKey]: mergeMessages(prev[peerKey], [incoming]),
      }));
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("new_message", onNewMessage);

    if (!socket.connected) {
      socket.connect();
    } else {
      setConnected(true);
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("new_message", onNewMessage);
    };
  }, [currentUserId]);

  // 3. Peer select hone par history fetch + 'join_conversation' emit
  const openConversation = useCallback(async (peerId) => {
    if (!peerId) return;
    setRoomError("");
    setLoadingHistory(true);

    try {
      const historyRes = await fetchConversationMessages(peerId, {
        page: 1,
        limit: 50,
      });
      const rawDocs = Array.isArray(historyRes?.data) ? historyRes.data : [];
      const chronological = [...rawDocs].reverse();

      setMessagesByPeer((prev) => ({
        ...prev,
        [peerId]: mergeMessages(prev[peerId], chronological),
      }));
    } catch (err) {
      setRoomError(err?.message || "Failed to load message history.");
    } finally {
      setLoadingHistory(false);
    }

    const socket = getChatSocket();
    const emitJoin = () => {
      socket.emit("join_conversation", { targetUserId: peerId }, (ack) => {
        if (!ack?.success) {
          setRoomError(ack?.message || "Could not join conversation room.");
        }
      });
    };

    if (socket.connected) {
      emitJoin();
    } else {
      socket.once("connect", emitJoin);
    }
  }, []);

  useEffect(() => {
    if (selectedUserId) {
      openConversation(selectedUserId);
    }
  }, [selectedUserId, openConversation]);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, selectedUserId]);

  const handleSelectPeer = (peer) => {
    const id = peer._id || peer.id;
    setSelectedUserId(id);
    setSearchParams({ userId: id }, { replace: true });
  };

  const removeOptimisticMsg = (peerId, clientTempId) => {
    setMessagesByPeer((prev) => ({
      ...prev,
      [peerId]: (prev[peerId] || []).filter(
        (m) => m.clientTempId !== clientTempId
      ),
    }));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const cleanText = draft.trim();
    if (!cleanText || !selectedUserId || sending) return;

    const targetId = selectedUserId;
    const clientTempId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const optimisticMsg = {
      clientTempId,
      senderId: currentUserId,
      receiverId: targetId,
      message: cleanText,
      createdAt: new Date().toISOString(),
      pending: true,
    };

    setMessagesByPeer((prev) => ({
      ...prev,
      [targetId]: mergeMessages(prev[targetId], [optimisticMsg]),
    }));
    setDraft("");
    setSending(true);
    setRoomError("");

    const socket = getChatSocket();

    // Socket connected ho toh live socket emit use karo
    if (socket.connected) {
      socket.emit(
        "send_message",
        {
          targetUserId: targetId,
          message: cleanText,
          clientTempId,
        },
        (ack) => {
          setSending(false);
          if (!ack?.success) {
            setRoomError(ack?.message || "Failed to send message.");
            removeOptimisticMsg(targetId, clientTempId);
          }
        }
      );
      return;
    }

    // Socket offline ho toh REST sendMessageApi fallback use karo
    try {
      const apiRes = await sendMessageApi(targetId, {
        message: cleanText,
        clientTempId,
      });
      if (apiRes?.data) {
        setMessagesByPeer((prev) => ({
          ...prev,
          [targetId]: mergeMessages(prev[targetId], [apiRes.data]),
        }));
      }
    } catch (err) {
      setRoomError(err?.message || "Failed to send message.");
      removeOptimisticMsg(targetId, clientTempId);
    } finally {
      setSending(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#d8ccb8]">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#65564f]">
              § 3 · Live Dispatch
            </p>
            <h1 className="font-editorial text-3xl md:text-4xl text-[#231917] mt-1">
              Build <span className="italic text-[#581718]">messages.</span>
            </h1>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] border ${
              connected
                ? "bg-[#f3ece0] border-[#1f3a3d]/40 text-[#1f3a3d]"
                : "bg-[#581718]/10 border-[#581718]/40 text-[#581718]"
            }`}
          >
            {connected ? <FiWifi size={12} /> : <FiWifiOff size={12} />}
            {connected ? "Socket Live" : "Offline"}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 dt-surface overflow-hidden min-h-[520px]">
          {/* Left Sidebar: Accepted Matches */}
          <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#d8ccb8] bg-[#f3ece0]/60">
            <div className="px-4 py-3 border-b border-[#e4d9c8] text-[11px] font-semibold uppercase tracking-[0.18em] text-[#65564f]">
              Connections ({matches.length})
            </div>

            {loadingMatches ? (
              <div className="p-6 text-xs text-[#65564f]">Loading matches…</div>
            ) : matches.length === 0 ? (
              <div className="p-6 text-xs text-[#5c4e47]">
                No accepted connections yet. Accept a request first to start chatting.
              </div>
            ) : (
              <div className="divide-y divide-[#e4d9c8] max-h-[460px] overflow-y-auto">
                {matches.map((peer) => {
                  const peerId = peer._id || peer.id;
                  const fullName =
                    `${peer.firstName || ""} ${peer.lastName || ""}`.trim() ||
                    "Developer";
                  const isSelected = peerId === selectedUserId;

                  return (
                    <button
                      key={peerId}
                      type="button"
                      onClick={() => handleSelectPeer(peer)}
                      className={`w-full px-4 py-3.5 flex items-center gap-3 text-left transition cursor-pointer ${
                        isSelected
                          ? "bg-[#f8f3ea] border-l-4 border-l-[#581718]"
                          : "hover:bg-[#f8f3ea]/70"
                      }`}
                    >
                      <DeveloperAvatar
                        photoUrl={peer.photoUrl}
                        name={fullName}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-editorial text-lg text-[#231917] capitalize truncate">
                          {fullName}
                        </p>
                        <p className="text-[11px] text-[#65564f] truncate">
                          {peer.headline || "Software Engineer & Builder"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Right Pane: Conversation Thread */}
          <section className="md:col-span-8 flex flex-col bg-[#f8f3ea]">
            {activePeer ? (
              <>
                <div className="px-5 py-3.5 border-b border-[#d8ccb8] bg-[#f3ece0] flex items-center gap-3">
                  <DeveloperAvatar
                    photoUrl={activePeer.photoUrl}
                    name={
                      `${activePeer.firstName || ""} ${
                        activePeer.lastName || ""
                      }`.trim() || "Developer"
                    }
                    size="sm"
                  />
                  <div className="min-w-0">
                    <h2 className="font-editorial text-xl text-[#231917] capitalize truncate">
                      {`${activePeer.firstName || ""} ${
                        activePeer.lastName || ""
                      }`.trim() || "Developer"}
                    </h2>
                    <p className="text-xs text-[#65564f] truncate">
                      {activePeer.headline || "Connected on DevTinder"}
                    </p>
                  </div>
                </div>

                {roomError && (
                  <div className="mx-5 mt-4 px-3.5 py-2.5 text-xs bg-[#581718]/10 border border-[#581718] text-[#581718]">
                    {roomError}
                  </div>
                )}

                <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[360px]">
                  {loadingHistory && activeMessages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-[#65564f]">
                      Loading conversation…
                    </div>
                  ) : activeMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 text-[#65564f]">
                      <FiMessageSquare size={22} className="mb-2 text-[#581718]" />
                      <p className="font-editorial text-xl text-[#231917]">
                        Start the{" "}
                        <span className="italic text-[#581718]">
                          conversation.
                        </span>
                      </p>
                      <p className="text-xs mt-1">
                        Say hello and plan your next build together.
                      </p>
                    </div>
                  ) : (
                    activeMessages.map((msg, idx) => {
                      const isMine =
                        (msg.senderId || "").toString() ===
                        currentUserId.toString();
                      return (
                        <div
                          key={msg._id || msg.clientTempId || idx}
                          className={`flex ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[75%] px-4 py-2.5 text-sm border ${
                              isMine
                                ? "bg-[#581718] text-[#fbf7f0] border-[#581718]"
                                : "bg-[#f3ece0] text-[#231917] border-[#d8ccb8]"
                            } ${msg.pending ? "opacity-70" : ""}`}
                          >
                            <p className="break-words">{msg.message}</p>
                            <p
                              className={`text-[10px] mt-1 ${
                                isMine ? "text-[#fbf7f0]/75" : "text-[#65564f]"
                              }`}
                            >
                              {msg.pending ? "Sending…" : ""}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form
                  onSubmit={handleSendMessage}
                  className="p-4 border-t border-[#d8ccb8] bg-[#f3ece0] flex items-center gap-3"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${activePeer.firstName || "developer"}…`}
                    maxLength={2000}
                    className="flex-1 px-3.5 py-2.5 text-sm bg-[#f8f3ea] text-[#231917] placeholder-[#8c7b72] border border-[#d8ccb8] focus:outline-none focus:border-[#581718]"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || sending}
                    className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] dt-btn-primary inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <FiSend size={13} />
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-center text-sm text-[#65564f]">
                Select a connection on the left to open chat.
              </div>
            )}
          </section>
        </div>
      </div>
    </AppLayout>
  );
}