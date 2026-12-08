import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="dt-canvas px-6 pt-2 pb-10">
      <div className="max-w-6xl mx-auto">
        <div className="border-t border-[#c9b99e] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-[13px] text-[#5e4f47]">
          <p className="leading-relaxed">
            © 2026 DevTinder · Built for builders who ship together. · Crafted by Naval Joshi
          </p>

          <div className="flex items-center gap-6">
            <a
              href="https://github.com/navaljoshi04"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#231917] transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#231917] transition-colors"
            >
              LinkedIn
            </a>
            <Link
              to="/feed"
              className="hover:text-[#231917] transition-colors"
            >
              Feed
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}