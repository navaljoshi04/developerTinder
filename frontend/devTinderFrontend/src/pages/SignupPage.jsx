import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/layouts/AuthLayout.jsx";
import { useAuth } from "../hooks/useAuth.js";

function getDefaultAvatarUrl(firstName) {
  const cleanSeed = (firstName || "Builder").trim();
  return `https://api.dicebear.com/9.x/lorelei/svg?seed=${encodeURIComponent(
    cleanSeed
  )}`;
}

export default function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    skills: "",
    photoUrl: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedFirstName = formData.firstName.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedFirstName || !trimmedEmail || !formData.password.trim()) {
      setError("First name, email, and password are required.");
      return;
    }

    setLoading(true);
    try {
      const trimmedPhotoUrl = formData.photoUrl.trim();
      const payload = {
        firstName: trimmedFirstName,
        lastName: formData.lastName.trim(),
        emailId: trimmedEmail,
        password: formData.password,
        photoUrl: trimmedPhotoUrl || getDefaultAvatarUrl(trimmedFirstName),
        skills: formData.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await signup(payload);
      navigate("/login");
    } catch (err) {
      setError(err?.message || "Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="JOIN THE DIRECTORY"
      title="Create your developer profile."
      subtitle="Share your stack, discover collaborators, and start building side projects or prep sprints together."
      footerText="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkTo="/login"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div className="p-3.5 text-sm bg-[#581718]/10 border border-[#581718] text-[#581718]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="firstName"
              className="block text-xs font-semibold uppercase tracking-wider text-[#231917] mb-2"
            >
              First Name
            </label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              placeholder="First name"
              value={formData.firstName}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-[#f8f3ea] text-[#231917] placeholder-[#8c7b72] border border-[#d8ccb8] focus:outline-none focus:border-[#581718]"
            />
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="block text-xs font-semibold uppercase tracking-wider text-[#231917] mb-2"
            >
              Last Name
            </label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              placeholder="Last name"
              value={formData.lastName}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-[#f8f3ea] text-[#231917] placeholder-[#8c7b72] border border-[#d8ccb8] focus:outline-none focus:border-[#581718]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#231917] mb-2"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm bg-[#f8f3ea] text-[#231917] placeholder-[#8c7b72] border border-[#d8ccb8] focus:outline-none focus:border-[#581718]"
          />
        </div>

        <div>
          <label
            htmlFor="skills"
            className="block text-xs font-semibold uppercase tracking-wider text-[#231917] mb-2"
          >
            Core Skills{" "}
            <span className="font-normal text-[#65564f]">(comma separated)</span>
          </label>
          <input
            id="skills"
            name="skills"
            type="text"
            placeholder="React, Node.js, MongoDB, PostgreSQL, Java"
            value={formData.skills}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm bg-[#f8f3ea] text-[#231917] placeholder-[#8c7b72] border border-[#d8ccb8] focus:outline-none focus:border-[#581718]"
          />
        </div>

        <div>
          <label
            htmlFor="photoUrl"
            className="block text-xs font-semibold uppercase tracking-wider text-[#231917] mb-2"
          >
            Profile Photo URL{" "}
            <span className="font-normal text-[#65564f]">(optional)</span>
          </label>
          <input
            id="photoUrl"
            name="photoUrl"
            type="url"
            placeholder="https://example.com/avatar.png"
            value={formData.photoUrl}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm bg-[#f8f3ea] text-[#231917] placeholder-[#8c7b72] border border-[#d8ccb8] focus:outline-none focus:border-[#581718]"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-semibold uppercase tracking-wider text-[#231917] mb-2"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={formData.password}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm bg-[#f8f3ea] text-[#231917] placeholder-[#8c7b72] border border-[#d8ccb8] focus:outline-none focus:border-[#581718]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 text-sm font-semibold dt-btn-primary disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Creating profile..." : "Create Account"}
        </button>
      </form>
    </AuthLayout>
  );
}