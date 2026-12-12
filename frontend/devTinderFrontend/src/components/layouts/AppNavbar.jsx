import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiUser } from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";
export default function AppNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navLinkClass = (path) =>
    `text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
      pathname === path
        ? "text-[#581718] underline underline-offset-4"
        : "text-[#65564f] hover:text-[#231917]"
    }`;

  const profileLinkClass = `inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
    pathname === "/profile"
      ? "text-[#581718] underline underline-offset-4"
      : "text-[#231917] hover:text-[#581718]"
  }`;

  return (
    <header className="border-b border-[#d8ccb8] px-6 py-4 bg-[#f3ece0]">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/feed"
          className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-[#231917]"
        >
          Dev<span className="italic text-[#581718]">Tinder</span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link to="/feed" className={navLinkClass("/feed")}>
            Feed
          </Link>
          <Link to="/connections" className={navLinkClass("/connections")}>
            Connections
          </Link>
          <Link to="/chat" className={navLinkClass("/chat")}>
            Chat
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            to="/profile"
            title="View & edit your profile and photo"
            className={profileLinkClass}
          >
            <FiUser size={14} className="text-[#581718]" />
            <span>{user?.firstName ? `Hi, ${user.firstName}` : "Profile"}</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider dt-btn-outline cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>
    </header>
  );
}