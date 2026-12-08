import { Link } from "react-router-dom";

export default function AuthLayout({
  eyebrow = "DEVTINDER · DEVELOPER NETWORK",
  title,
  subtitle,
  children,
  footerText,
  footerLinkLabel,
  footerLinkTo,
}) {
  return (
    <div className="min-h-screen dt-canvas flex flex-col">
      {/* Top Minimal Editorial Bar */}
      <header className="border-b border-[#d8ccb8] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="font-editorial text-2xl font-medium tracking-tight text-[#231917]">
            Dev<span className="italic text-[#581718]">Tinder</span>
          </Link>
          <Link
            to="/"
            className="text-sm font-medium text-[#65564f] hover:text-[#231917] transition-colors"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      {/* Main Split Container */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 max-w-6xl w-full mx-auto">
        {/* Left: Form Column */}
        <div className="lg:col-span-6 flex items-center justify-center px-6 py-12 lg:py-16">
          <div className="w-full max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#65564f] mb-2">
              {eyebrow}
            </p>
            <h1 className="font-editorial text-4xl sm:text-[2.75rem] leading-[1.1] text-[#231917]">
              {title}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#65564f] leading-relaxed">
              {subtitle}
            </p>

            <div className="mt-8">{children}</div>

            {footerText && footerLinkLabel && footerLinkTo && (
              <p className="mt-6 pt-5 border-t border-[#d8ccb8] text-sm text-[#65564f]">
                {footerText}{" "}
                <Link
                  to={footerLinkTo}
                  className="font-semibold text-[#581718] underline underline-offset-4 hover:text-[#421011]"
                >
                  {footerLinkLabel}
                </Link>
              </p>
            )}
          </div>
        </div>

        {/* Right: Deep Burgundy Editorial Showcase */}
        <div className="hidden lg:flex lg:col-span-6 p-8 items-center">
          <div className="w-full h-full min-h-[540px] dt-accent-panel rounded-sm p-10 flex flex-col justify-between border border-[#3d0e0f]">
            <div>
              <span className="inline-block text-xs uppercase tracking-[0.2em] text-[#e7d8c6] border border-[#8d4345] px-3 py-1">
                PAIR · MATCH · SHIP
              </span>
              <h2 className="mt-6 font-editorial text-4xl leading-[1.15] text-[#f7f2e8]">
                Find builders who think in <span className="italic">systems</span>, not just syntax.
              </h2>
              <p className="mt-4 text-sm text-[#e6d7c6] leading-relaxed max-w-md">
                Swipe through developer profiles, send connection requests, and jump straight into
                real-time conversations once you match.
              </p>
            </div>

            {/* Sample Match Preview Card */}
            <div className="bg-[#f8f3ea] text-[#231917] p-5 border border-[#d8ccb8]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-editorial text-xl font-medium">Aarav Mehta</p>
                  <p className="text-xs text-[#65564f]">Backend Engineer · Distributed Systems</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-[#581718] text-[#f7f2e8]">
                  94% Match
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {["Node.js", "PostgreSQL", "Redis", "Socket.IO"].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2.5 py-0.5 bg-[#ece3d3] text-[#231917] border border-[#d8ccb8]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}