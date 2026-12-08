import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  FiBriefcase,
  FiCheckCircle,
  FiCompass,
  FiHeart,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";
import AppLayout from "../components/layouts/AppLayout";
import DeveloperAvatar from "../components/common/DeveloperAvatar";
import { fetchFeedUsers, sendConnectionAction } from "../services/feedServices";

export default function FeedPage() {
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchFeedUsers({ page: 1, limit: 15 });
      console.log(data, "data yeh h :");
      const list = data?.feed || data?.users || data || [];
      console.log("list aai ", list);
      setProfiles(Array.isArray(list) ? list : []);
      setCurrentIndex(0);
    } catch (err) {
      setError(err?.message || "Unable to load discovery feed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const currentProfile = profiles[currentIndex] || null;

  const handleDecision = async (status) => {
    if (!currentProfile || actionLoading) return;
    const targetId = currentProfile._id || currentProfile.id;
    const fullName = `${currentProfile.firstName || ""} ${
      currentProfile.lastName || ""
    }`.trim();

    setActionLoading(true);
    setError("");
    try {
      await sendConnectionAction({ status, toUserId: targetId });
      setToast(
        status === "interested"
          ? `Connection request sent to ${fullName || "developer"}.`
          : `Passed on ${fullName || "profile"}.`
      );
      setCurrentIndex((prev) => prev + 1);
      setTimeout(() => setToast(""), 2600);
    } catch (err) {
      setError(err?.message || "Action failed. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const fullName = currentProfile
    ? `${currentProfile.firstName || ""} ${currentProfile.lastName || ""}`.trim()
    : "";

  const skills = Array.isArray(currentProfile?.skills)
    ? currentProfile.skills
    : [];
  const lookingFor = Array.isArray(currentProfile?.lookingFor)
    ? currentProfile.lookingFor
    : [];

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#d8ccb8]">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#65564f]">
              § 1 · Discovery Feed
            </p>
            <h1 className="font-editorial text-3xl md:text-4xl text-[#231917] mt-1">
              Find your next{" "}
              <span className="italic text-[#581718]">build partner.</span>
            </h1>
          </div>

          {!loading && currentProfile && (
            <span className="text-xs uppercase tracking-[0.16em] text-[#65564f] bg-[#f4ede1] border border-[#d8ccb8] px-3.5 py-1.5 rounded-full self-start sm:self-auto">
              Profile {currentIndex + 1} of {profiles.length}
            </span>
          )}
        </div>

        {/* Feedback / Error Banners */}
        {toast && (
          <div className="mt-5 max-w-xl mx-auto px-4 py-3 text-sm bg-[#1f3a3d]/10 border border-[#1f3a3d] text-[#1f3a3d] rounded-full flex items-center justify-center gap-2 text-center">
            <FiCheckCircle className="shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {error && (
          <div className="mt-5 max-w-xl mx-auto px-4 py-3 text-sm bg-[#b91c1c]/10 border border-[#b91c1c] text-[#991b1b] rounded-full text-center">
            {error}
          </div>
        )}

        {/* Circular Dossier Stage */}
        <div className="mt-9 flex items-center justify-center">
          {loading ? (
            <div className="w-[360px] h-[360px] sm:w-[440px] sm:h-[440px] rounded-full dt-surface border-2 border-[#d8ccb8] ring-8 ring-[#f4ede1]/70 p-10 flex flex-col items-center justify-center text-center shadow-md">
              <p className="font-editorial text-2xl text-[#231917]">
                Curating developer dossiers…
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#65564f]">
                Matching stack & collaboration signals
              </p>
            </div>
          ) : currentProfile ? (
            <article className="w-[410px] h-[410px] sm:w-[540px] sm:h-[540px] rounded-full dt-surface border-2 border-[#d8ccb8] ring-8 ring-[#f4ede1]/70 p-8 sm:p-12 flex flex-col items-center justify-between text-center shadow-lg transition-all duration-200">
              {/* Top Status */}
              <div className="w-[72%] pt-1 flex flex-col items-center">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#65564f]">
                  Developer Dossier
                </span>
                <span className="mt-1 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#1f3a3d] font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#1f3a3d]" />
                  {currentProfile.openToCollab !== false
                    ? "Open to Collab"
                    : "Selective Collab"}
                </span>
              </div>

              {/* Center Identity + Bio + Stack */}
              <div className="w-[82%] flex flex-col items-center my-auto py-2">
                <DeveloperAvatar
                  photoUrl={currentProfile.photoUrl}
                  name={fullName || "Developer"}
                  seed={currentProfile._id || currentProfile.id || fullName}
                  size="md"
                />

                <h2 className="mt-3 font-editorial text-2xl sm:text-3xl text-[#231917] capitalize leading-tight line-clamp-1">
                  {fullName || "Anonymous Builder"}
                </h2>

                <p className="mt-1 text-xs sm:text-sm text-[#5c4e47] font-medium line-clamp-1">
                  {currentProfile.headline || "Software Engineer & Builder"}
                </p>

                {/* Experience & Looking For */}
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#65564f]">
                  <span className="inline-flex items-center gap-1 bg-[#f4ede1] border border-[#dfd4c2] px-2.5 py-0.5 rounded-full">
                    <FiBriefcase size={11} />
                    {typeof currentProfile.experienceYears === "number"
                      ? `${currentProfile.experienceYears} yr${
                          currentProfile.experienceYears === 1 ? "" : "s"
                        } exp`
                      : "Builder"}
                  </span>

                  {lookingFor.length > 0 && (
                    <span className="inline-flex items-center gap-1 bg-[#f4ede1] border border-[#dfd4c2] px-2.5 py-0.5 rounded-full">
                      <FiCompass size={11} />
                      {lookingFor.join(" · ")}
                    </span>
                  )}
                </div>

                {/* About */}
                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#2f2421] line-clamp-2 max-w-[92%]">
                  {currentProfile.about ||
                    "Looking to collaborate on backend architectures, full-stack products, and technical problem solving."}
                </p>

                {/* Core Stack */}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 max-w-[90%]">
                  {skills.length > 0 ? (
                    skills.slice(0, 5).map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="px-2.5 py-0.5 text-[11px] font-medium bg-[#f8f3ea] border border-[#d8ccb8] text-[#231917] rounded-full"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] italic text-[#7a6b63]">
                      Full-stack & systems engineering
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Pass & Connect Buttons */}
              <div className="w-[70%] pb-1 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleDecision("ignored")}
                  className="flex-1 py-2.5 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] rounded-full border border-[#dc2626] text-[#b91c1c] bg-[#fef2f2]/80 hover:bg-[#dc2626] hover:text-white transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <FiX size={14} />
                  Pass
                </button>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleDecision("interested")}
                  className="flex-1 py-2.5 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] rounded-full bg-gradient-to-r from-[#581718] via-[#6e1c1e] to-[#871f24] hover:from-[#471112] hover:to-[#6e181c] text-[#fbf7f0] shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <FiHeart size={13} className="fill-current" />
                  Connect
                </button>
              </div>
            </article>
          ) : (
            <div className="w-[380px] h-[380px] sm:w-[460px] sm:h-[460px] rounded-full dt-surface border-2 border-[#d8ccb8] ring-8 ring-[#f4ede1]/70 p-10 flex flex-col items-center justify-center text-center shadow-md">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#65564f]">
                All Caught Up
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#231917] mt-2 leading-snug max-w-[80%]">
                No more profiles in your feed right now.
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#5c4e47] max-w-[78%] leading-relaxed">
                Check your connections or refresh the feed.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 max-w-[82%]">
                <button
                  type="button"
                  onClick={loadFeed}
                  className="px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] rounded-full border border-[#231917] text-[#231917] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FiRefreshCw size={12} />
                  Refresh
                </button>
                <Link
                  to="/connections"
                  className="px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] rounded-full dt-btn-primary"
                >
                  Connections →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}