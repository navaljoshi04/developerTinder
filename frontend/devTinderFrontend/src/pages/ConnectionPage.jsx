import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiCheck,
  FiMessageSquare,
  FiRefreshCw,
  FiUserCheck,
  FiUserPlus,
  FiX,
} from "react-icons/fi";
import AppLayout from "../components/layouts/AppLayout";
import DeveloperAvatar from "../components/common/DeveloperAvatar";

import { getMatches, getReceivedRequests,reviewConnectionRequest } from "../services/connectionServices";
import { useAuth } from "../hooks/useAuth";

function extractOtherUser(item, currentUserId){
    const from = item?.fromUserId;
    const to= item?.toUserId;

    const fromId = (from?._id || from?.id || "").toString();
    const toId = (to?._id || to?.id || "").toString();
    const me = (currentUserId || "").toString();

    if(from?._id &&to?._id && me){
       if (fromId === me) return to;
       if (toId === me) return from;
    }
    return from?._id ? from : item?.user?._id ? item.user : item;
}

export default function ConnectionsPage() {
  const navigate = useNavigate();
  const {user} = useAuth();
  const currentUserId= user?.id; 
  const [activeTab, setActiveTab] = useState("connections"); // "connections" | "requests"
  const [connections, setConnections] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [connRes, reqRes] = await Promise.allSettled([
        getMatches(),
        getReceivedRequests(),
      ]);

      if (connRes.status === "fulfilled") {
        const list =
          connRes.value?.connections ||
          connRes.value?.data ||
          connRes.value?.matches ||
          connRes.value?.feed ||
          [];
        setConnections(Array.isArray(list) ? list : []);
      }

      if (reqRes.status === "fulfilled") {
        const reqList =
          reqRes.value?.requests ||
          reqRes.value?.data ||
          reqRes.value?.connect ||
          reqRes.value?.connectionRequests ||
          [];
        setRequests(Array.isArray(reqList) ? reqList : []);
      }

      if (
        connRes.status === "rejected" &&
        reqRes.status === "rejected"
      ) {
        setError(
          connRes.reason?.message ||
            reqRes.reason?.message ||
            "Could not load connections right now."
        );
      }
    } catch (err) {
      setError(err?.message || "Something went wrong while loading network.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleReview = async (requestItem, action) => {
    const requestId = requestItem?._id || requestItem?.id;
    if (!requestId) return;

    setBusyId(requestId);
    setError("");
    try {
      await reviewConnectionRequest(requestId, action);
      setRequests((prev) =>
        prev.filter((r) => (r?._id || r?.id) !== requestId)
      );

      if (action === "accepted") {
        const acceptedUser = extractOtherUser(requestItem,currentUserId);
        if (acceptedUser?._id) {
          setConnections((prev) => [acceptedUser, ...prev]);
        }
      }
    } catch (err) {
      setError(err?.message || `Could not ${action} request.`);
    } finally {
      setBusyId(null);
    }
  };

  const tabClass = (tab) =>
    `px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] border-b-2 inline-flex items-center gap-2 transition cursor-pointer ${
      activeTab === tab
        ? "border-[#581718] text-[#581718]"
        : "border-transparent text-[#65564f] hover:text-[#231917]"
    }`;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#d8ccb8]">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#65564f]">
              § 2 · Build Network
            </p>
            <h1 className="font-editorial text-3xl md:text-4xl text-[#231917] mt-1">
              Your <span className="italic text-[#581718]">connections.</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] dt-btn-outline inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer disabled:opacity-60"
          >
            <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Editorial Tabs */}
        <div className="mt-6 flex items-center gap-6 border-b border-[#e4d9c8]">
          <button
            type="button"
            onClick={() => setActiveTab("connections")}
            className={tabClass("connections")}
          >
            <FiUserCheck size={14} />
            <span>Connections</span>
            <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#f3ece0] border border-[#d8ccb8] text-[#231917]">
              {connections.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("requests")}
            className={tabClass("requests")}
          >
            <FiUserPlus size={14} />
            <span>Requests</span>
            <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#581718] text-[#fbf7f0]">
              {requests.length}
            </span>
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mt-6 px-4 py-3 text-sm bg-[#581718]/10 border border-[#581718] text-[#581718]">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="mt-10 dt-surface p-10 text-center">
            <p className="font-editorial text-2xl text-[#231917]">
              Gathering your <span className="italic text-[#581718]">circle…</span>
            </p>
            <p className="text-xs uppercase tracking-[0.16em] text-[#65564f] mt-2">
              Syncing connections & requests
            </p>
          </div>
        ) : activeTab === "connections" ? (
          /* ACCEPTED CONNECTIONS LIST */
          connections.length === 0 ? (
            <div className="mt-10 dt-surface p-10 text-center">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#65564f]">
                No Connections Yet
              </p>
              <h2 className="font-editorial text-3xl text-[#231917] mt-2">
                Your build circle is{" "}
                <span className="italic text-[#581718]">just starting.</span>
              </h2>
              <p className="text-sm text-[#5c4e47] mt-2 max-w-md mx-auto">
                Head back to the discovery feed to send connection requests to
                developers you want to collaborate with.
              </p>
              <button
                type="button"
                onClick={() => navigate("/feed")}
                className="mt-6 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] dt-btn-primary cursor-pointer"
              >
                Explore Feed →
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
              {connections.map((rawUser, idx) => {
                const dev = extractOtherUser(rawUser,currentUserId);
                console.log("dev hai:", dev);
                const fullName =
                  `${dev?.firstName || ""} ${dev?.lastName || ""}`.trim() ||
                  "Developer";
                const skills = Array.isArray(dev?.skills) ? dev.skills : [];

                return (
                  <article
                    key={dev?._id || idx}
                    className="dt-surface p-6 flex flex-col justify-between gap-5 shadow-xs hover:border-[#b9a890] transition"
                  >
                    <div className="flex items-start gap-4">
                      <DeveloperAvatar
                        photoUrl={dev?.photoUrl}
                        name={fullName}
                        size="md"
                      />

                      <div className="min-w-0 flex-1">
                        <h2 className="font-editorial text-2xl text-[#231917] capitalize truncate">
                          {fullName}
                        </h2>
                        <p className="text-xs text-[#65564f] mt-0.5 truncate">
                          {dev?.headline || "Software Engineer & Builder"}
                        </p>

                        {skills.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {skills.slice(0, 4).map((skill, sIdx) => (
                              <span
                                key={`${skill}-${sIdx}`}
                                className="px-2.5 py-0.5 text-[11px] bg-[#f8f3ea] border border-[#d8ccb8] text-[#231917] rounded-full"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#e4d9c8] flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-[0.15em] text-[#1f3a3d] font-semibold">
                        ● Connected
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/chat${dev?._id ? `?userId=${dev._id}` : ""}`)
                        }
                        className="px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] dt-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <FiMessageSquare size={13} />
                        Message
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : /* INCOMING REQUESTS LIST */
        requests.length === 0 ? (
          <div className="mt-10 dt-surface p-10 text-center">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#65564f]">
              Inbox Clear
            </p>
            <h2 className="font-editorial text-3xl text-[#231917] mt-2">
              No pending{" "}
              <span className="italic text-[#581718]">requests.</span>
            </h2>
            <p className="text-sm text-[#5c4e47] mt-2">
              When another builder sends you a connection request, it will show
              up right here.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {requests.map((reqItem, idx) => {
              const reqId = reqItem?._id || reqItem?.id || idx;
              const sender = extractOtherUser(reqItem,currentUserId);
              const fullName =
                `${sender?.firstName || ""} ${sender?.lastName || ""}`.trim() ||
                "Developer";
              const isBusy = busyId === reqId;

              return (
                <article
                  key={reqId}
                  className="dt-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <DeveloperAvatar
                      photoUrl={sender?.photoUrl}
                      name={fullName}
                      size="md"
                    />

                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#65564f]">
                        Incoming Request
                      </p>
                      <h2 className="font-editorial text-2xl text-[#231917] capitalize truncate">
                        {fullName}
                      </h2>
                      <p className="text-xs text-[#5c4e47] truncate">
                        {sender?.headline ||
                          sender?.about ||
                          "Wants to collaborate on DevTinder"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleReview(reqItem, "rejected")}
                      className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] border border-[#b91c1c] text-[#991b1b] hover:bg-[#b91c1c]/10 inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                    >
                      <FiX size={14} />
                      Reject
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleReview(reqItem, "accepted")}
                      className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] dt-btn-primary inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                    >
                      <FiCheck size={14} />
                      {isBusy ? "Saving…" : "Accept"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}