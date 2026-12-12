import { useState } from "react";
import {
  FiBriefcase,
  FiCamera,
  FiCheckCircle,
  FiEdit3,
  FiMail,
} from "react-icons/fi";
import AppLayout from "../components/layouts/AppLayout";
import DeveloperAvatar from "../components/common/DeveloperAvatar";
import EditProfileModal from "../components/profile/EditProfileModel";
import { useAuth } from "../hooks/useAuth";
import { updateUserProfile } from "../services/profileService";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState("");

  const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();
  const skills = Array.isArray(user?.skills) ? user.skills : [];

  const handleSaveProfile = async (payload) => {
    // 1. Apne backend user-services PATCH endpoint ko call karo:
    const res = await updateUserProfile(payload);
    const updatedUser = res?.profile || res?.data || { ...user, ...payload };
    setUser(updatedUser);

    setToast("Your developer dossier & photo have been updated.");
    setTimeout(() => setToast(""), 3000);
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#d8ccb8]">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#65564f]">
              § 4 · Personal Dossier
            </p>
            <h1 className="font-editorial text-3xl md:text-4xl text-[#231917] mt-1">
              Your <span className="italic text-[#581718]">builder profile.</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] bg-gradient-to-r from-[#581718] to-[#7c1d24] hover:from-[#471112] hover:to-[#66171d] text-[#fbf7f0] inline-flex items-center gap-2 self-start sm:self-auto shadow-xs transition cursor-pointer"
          >
            <FiEdit3 size={14} />
            Edit Photo & Profile
          </button>
        </div>

        {/* Success Toast */}
        {toast && (
          <div className="mt-5 px-4 py-3 text-sm bg-[#1f3a3d]/10 border border-[#1f3a3d] text-[#1f3a3d] flex items-center gap-2">
            <FiCheckCircle className="shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Main Profile Dossier Card */}
        <section className="mt-8 dt-surface p-7 sm:p-10 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[#e4d9c8]">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#65564f]">
              Public Discovery Preview
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#1f3a3d] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#1f3a3d]" />
              {user?.openToCollab !== false
                ? "Open to Collab"
                : "Selective Collab"}
            </span>
          </div>

          {/* Avatar + Primary Identity */}
          <div className="mt-7 flex flex-col sm:flex-row sm:items-center gap-6">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              title="Click to update your profile photo"
              className="relative group self-start cursor-pointer"
            >
              <DeveloperAvatar
                photoUrl={user?.photoUrl}
                name={fullName || "Builder"}
                seed={user?._id || user?.id || fullName}
                size="lg"
              />
              <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#231917] group-hover:bg-[#581718] text-[#fbf7f0] flex items-center justify-center border-2 border-[#fbf7f0] shadow-sm transition">
                <FiCamera size={14} />
              </span>
            </button>

            <div className="flex-1 min-w-0">
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#231917] capitalize leading-tight">
                {fullName || "Developer"}
              </h2>
              <p className="mt-1 text-sm text-[#5c4e47] font-medium">
                {user?.headline || "Software Engineer & Builder"}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#65564f]">
                {user?.emailId && (
                  <span className="inline-flex items-center gap-1.5 bg-[#f4ede1] border border-[#dfd4c2] px-3 py-1 rounded-full">
                    <FiMail size={12} />
                    {user.emailId}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 bg-[#f4ede1] border border-[#dfd4c2] px-3 py-1 rounded-full">
                  <FiBriefcase size={12} />
                  {typeof user?.experienceYears === "number"
                    ? `${user.experienceYears} yr${
                        user.experienceYears === 1 ? "" : "s"
                      } exp`
                    : "Builder"}
                </span>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div className="mt-7 pt-6 border-t border-[#e4d9c8]">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#65564f] mb-2">
              Engineering Focus
            </p>
            <p className="text-base leading-relaxed text-[#2f2421]">
              {user?.about ||
                "Add a short note about what you're building so other developers know how you like to collaborate."}
            </p>
          </div>

          {/* Skills */}
          <div className="mt-6">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#65564f] mb-2.5">
              Core Stack
            </p>
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className="px-3 py-1 text-xs font-medium bg-[#f8f3ea] border border-[#d8ccb8] text-[#231917] rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="text-xs italic text-[#581718] hover:underline cursor-pointer"
              >
                + Add your tech stack tags
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Edit Photo & Profile Modal */}
      <EditProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={user}
        onSave={handleSaveProfile}
      />
    </AppLayout>
  );
}