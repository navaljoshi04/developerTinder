import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/layouts/AuthLayout.jsx";
import { useAuth } from "../hooks/useAuth.js";
const USER_SERVICE_URL = import.meta.env.VITE_USER_SERVICE_URL || "http://localhost:3000";

export default function LoginPage() {
  const navigate = useNavigate();
  const {login} = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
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
    if (!formData.email.trim() || !formData.password.trim()) {
      setError("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await login(formData);
      console.log("1. login resolved:", res);
      navigate("/feed",{replace:true});
      console.log("2. navigate called");
    } catch (err) {
      setError(err?.message || "Unable to sign in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="WELCOME BACK"
      title="Sign in to your account."
      subtitle="Pick up your discovery feed, review connection requests, and continue live chats."
      footerText="New to DevTinder?"
      footerLinkLabel="Create an account"
      footerLinkTo="/signup"
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div className="p-3.5 text-sm bg-[#581718]/10 border border-[#581718] text-[#581718]">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-[#231917] mb-2">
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
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-[#231917]">
              Password
            </label>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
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
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </AuthLayout>
  );
}