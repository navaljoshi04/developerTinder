import { useEffect, useState } from "react";
import { FiCamera, FiCheck, FiImage, FiX } from "react-icons/fi";
import DeveloperAvatar from "../common/DeveloperAvatar";

export default function EditProfileModal({
  isOpen,
  onClose,
  user,
  onSave,
}) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    photoUrl: "",
    headline: "",
    about: "",
    skillsInput: "",
    experienceYears: "",
    openToCollab: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        photoUrl: user.photoUrl || "",
        headline: user.headline || "",
        about: user.about || "",
        skillsInput: Array.isArray(user.skills) ? user.skills.join(", ") : "",
        experienceYears:
          typeof user.experienceYears === "number"
            ? String(user.experienceYears)
            : "",
        openToCollab: user.openToCollab !== false,
      });
      setError("");
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const fullName = `${formData.firstName} ${formData.lastName}`.trim() || "Builder";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.firstName.trim()) {
      setError("First name is required.");
      return;
    }

    const parsedSkills = formData.skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      photoUrl: formData.photoUrl.trim(),
      headline: formData.headline.trim(),
      about: formData.about.trim(),
      skills: parsedSkills,
      openToCollab: formData.openToCollab,
      ...(formData.experienceYears !== ""
        ? { experienceYears: Number(formData.experienceYears) }
        : {}),
    };

    setSaving(true);
    setError("");
    try {
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err?.message || "Could not update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231917]/55 backdrop-blur-[2px] p-4 overflow-y-auto"
      onClick={() => !saving && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-modal-title"
    >
      <div
        className="w-full max-w-2xl bg-[#fbf7f0] border border-[#d8ccb8] shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-6 sm:px-8 py-5 bg-[#f3ece0] border-b border-[#d8ccb8] flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#65564f]">
              Developer Dossier · Settings
            </p>
            <h2
              id="edit-profile-modal-title"
              className="font-editorial text-2xl text-[#231917] mt-0.5"
            >
              Update Photo & <span className="italic text-[#581718]">Profile</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full border border-[#d8ccb8] text-[#231917] hover:bg-[#e8decb] flex items-center justify-center transition cursor-pointer disabled:opacity-50"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="px-4 py-3 text-xs bg-[#b91c1c]/10 border border-[#b91c1c] text-[#991b1b]">
              {error}
            </div>
          )}

          {/* Live Photo Preview + URL Input */}
          <div className="p-5 bg-[#f4ede1]/80 border border-[#dfd4c2] flex flex-col sm:flex-row items-center gap-5">
            <div className="relative shrink-0">
              <DeveloperAvatar
                photoUrl={formData.photoUrl}
                name={fullName}
                seed={user?._id || user?.id || fullName}
                size="lg"
              />
              <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#581718] text-[#fbf7f0] flex items-center justify-center border-2 border-[#fbf7f0] shadow-xs">
                <FiCamera size={13} />
              </span>
            </div>

            <div className="flex-1 w-full">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#231917]">
                Profile Image URL
              </label>
              <p className="text-xs text-[#65564f] mt-0.5 mb-2.5">
                Paste a public image URL so other developers see your photo in the
                discovery feed and connections.
              </p>
              <div className="relative">
                <FiImage
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a6b63]"
                />
                <input
                  type="url"
                  name="photoUrl"
                  value={formData.photoUrl}
                  onChange={handleChange}
                  placeholder="https://avatars.githubusercontent.com/u/..."
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#fbf7f0] border border-[#d8ccb8] text-[#231917] focus:outline-none focus:border-[#581718]"
                />
              </div>
            </div>
          </div>

          {/* Name & Experience Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#65564f] mb-1.5">
                First Name *
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#fbf7f0] border border-[#d8ccb8] text-[#231917] focus:outline-none focus:border-[#581718]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#65564f] mb-1.5">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm bg-[#fbf7f0] border border-[#d8ccb8] text-[#231917] focus:outline-none focus:border-[#581718]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#65564f] mb-1.5">
                Experience (Yrs)
              </label>
              <input
                type="number"
                name="experienceYears"
                min="0"
                max="40"
                value={formData.experienceYears}
                onChange={handleChange}
                placeholder="e.g. 2"
                className="w-full px-3.5 py-2.5 text-sm bg-[#fbf7f0] border border-[#d8ccb8] text-[#231917] focus:outline-none focus:border-[#581718]"
              />
            </div>
          </div>

          {/* Headline */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#65564f] mb-1.5">
              Headline
            </label>
            <input
              type="text"
              name="headline"
              value={formData.headline}
              onChange={handleChange}
              placeholder="Full-Stack Developer · React, Node.js & Distributed Systems"
              className="w-full px-3.5 py-2.5 text-sm bg-[#fbf7f0] border border-[#d8ccb8] text-[#231917] focus:outline-none focus:border-[#581718]"
            />
          </div>

          {/* About / Bio */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#65564f] mb-1.5">
              Engineering Focus / Bio
            </label>
            <textarea
              name="about"
              rows={3}
              value={formData.about}
              onChange={handleChange}
              placeholder="What are you building or looking to collaborate on?"
              className="w-full px-3.5 py-2.5 text-sm bg-[#fbf7f0] border border-[#d8ccb8] text-[#231917] focus:outline-none focus:border-[#581718] resize-none"
            />
          </div>

          {/* Skills */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#65564f] mb-1.5">
              Core Stack (Comma Separated)
            </label>
            <input
              type="text"
              name="skillsInput"
              value={formData.skillsInput}
              onChange={handleChange}
              placeholder="React, Node.js, Java, PostgreSQL, Docker"
              className="w-full px-3.5 py-2.5 text-sm bg-[#fbf7f0] border border-[#d8ccb8] text-[#231917] focus:outline-none focus:border-[#581718]"
            />
          </div>

          {/* Open to Collab Toggle */}
          <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              name="openToCollab"
              checked={formData.openToCollab}
              onChange={handleChange}
              className="w-4 h-4 accent-[#581718]"
            />
            <span className="text-xs font-medium text-[#231917]">
              Show <span className="font-semibold text-[#1f3a3d]">Open to Collab</span> badge on my discovery card
            </span>
          </label>

          {/* Footer Buttons */}
          <div className="pt-5 border-t border-[#e4d9c8] flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] border border-[#231917] text-[#231917] hover:bg-[#231917]/5 transition cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] bg-gradient-to-r from-[#581718] via-[#6e1c1e] to-[#871f24] hover:from-[#471112] hover:to-[#6e181c] text-[#fbf7f0] shadow-xs inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <FiCheck size={14} />
              {saving ? "Saving Dossier…" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}