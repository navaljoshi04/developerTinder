import { Link } from "react-router-dom";
import Footer from "./Footer";

const SAMPLE_PROFILES = [
  {
    issue: "№ 01 · BACKEND & SYSTEMS",
    name: "Aarav Mehta",
    role: "Distributed Systems & Node.js",
    bio: "Building event-driven microservices, Redis caching layers, and real-time socket pipelines.",
    stack: ["Node.js", "PostgreSQL", "Redis", "Docker"],
  },
  {
    issue: "№ 02 · FULL-STACK & UI",
    name: "Meera Nair",
    role: "React, TypeScript & Product UI",
    bio: "Crafting editorial interfaces, accessible component systems, and snappy client state.",
    stack: ["React", "TypeScript", "Tailwind", "GraphQL"],
  },
  {
    issue: "№ 03 · INFRA & DSA",
    name: "Rohan Kulkarni",
    role: "Go, Kafka & Cloud Architecture",
    bio: "Pair-programming on high-throughput queues, system design mocks, and production debugging.",
    stack: ["Go", "Apache Kafka", "AWS", "Linux"],
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen dt-canvas text-[#231917]">
      <div className="dt-accent-panel px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.18em]">
        PEER CODE PAIRING · REAL-TIME CHAT · BUILT FOR DEVELOPERS WHO SHIP
      </div>

      <header className="border-b border-[#d8ccb8] px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#65564f]">
            <a href="#how-it-works" className="hover:text-[#231917] transition-colors">
              How It Works
            </a>
            <a href="#featured-devs" className="hover:text-[#231917] transition-colors">
              Builders
            </a>
            <a href="#architecture" className="hover:text-[#231917] transition-colors">
              Architecture
            </a>
          </nav>

          <Link
            to="/"
            className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-[#231917]"
          >
            Dev<span className="italic text-[#581718]">Tinder</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#231917] hover:text-[#581718] transition-colors"
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider dt-btn-primary"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#65564f] mb-4">
            № 01 · DEVELOPER COLLABORATION EDITION
          </p>

          <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.06] tracking-tight text-[#231917]">
            Great software starts with the <span className="italic text-[#581718]">right</span>{" "}
            collaborator.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#65564f] leading-relaxed max-w-xl">
            Browse developer profiles by stack and building intent, send focused connection
            requests, and jump straight into live conversations when both sides match.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/signup"
              className="px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] dt-btn-primary"
            >
              Create Developer Profile →
            </Link>
            <Link
              to="/login"
              className="px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] dt-btn-outline"
            >
              Enter Workspace
            </Link>
          </div>
        </div>

        {/* Right Hero Editorial Card */}
        <div className="lg:col-span-5">
          <div className="dt-surface p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#d8ccb8] pb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#65564f]">
              <span>LIVE DISCOVERY CARD</span>
              <span className="text-[#581718]">OPEN TO PAIR</span>
            </div>

            <div className="mt-5">
              <h2 className="font-editorial text-3xl text-[#231917]">Kabir Deshmukh</h2>
              <p className="text-sm text-[#65564f] mt-1">
                Full-Stack Engineer · Backend & Real-Time Systems
              </p>
              <p className="mt-4 text-sm text-[#231917]/90 leading-relaxed">
                Looking for a partner to build distributed side projects, run mock system design
                rounds, and ship clean production code.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {["Node.js", "Express", "React", "MongoDB", "Socket.IO"].map((skill) => (
                <span
                  key={skill}
                  className="text-xs px-3 py-1 bg-[#ece3d3] border border-[#d8ccb8] text-[#231917]"
                >
                  {skill}
                </span>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-[#d8ccb8] grid grid-cols-2 gap-3">
              <Link
                to="/login"
                className="py-2.5 text-center text-xs font-semibold uppercase tracking-wider dt-btn-outline"
              >
                Pass
              </Link>
              <Link
                to="/login"
                className="py-2.5 text-center text-xs font-semibold uppercase tracking-wider dt-btn-primary"
              >
                Connect
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Burgundy Feature Banner */}
      <section id="architecture" className="dt-accent-panel py-14 px-6 border-y border-[#3d0e0f]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] dt-text-gold">
              DESIGNED FOR SIGNAL OVER NOISE
            </p>
            <h2 className="mt-3 font-editorial text-3xl sm:text-5xl leading-[1.12] text-[#f7f2e8]">
              From discovery feed to <span className=" italic dt-text-gold mt-1">real-time</span> chat in two steps.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#e6d7c6] leading-relaxed max-w-2xl">
              No cluttered feeds or endless noise. Discover builders, accept requests cleanly, and
              chat over WebSockets once a connection is mutual.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            {[
              { step: "01", label: "Curated Feed", desc: "Filter & review developer profiles" },
              { step: "02", label: "Mutual Match", desc: "Send or accept connection requests" },
              { step: "03", label: "Instant Chat", desc: "Message matched peers live" },
            ].map((item) => (
              <div
                key={item.step}
                className="border border-[#8d4345]/70 bg-[#471112] px-4 py-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-[#f7f2e8]">{item.label}</p>
                  <p className="text-xs text-[#e6d7c6]">{item.desc}</p>
                </div>
                <span className="font-editorial italic text-xl text-[#f3ece0]">{item.step}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Builders Shelf */}
      <section id="featured-devs" className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#d8ccb8]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#65564f]">
              § II · SAMPLE DIRECTORY
            </p>
            <h2 className="mt-1 font-editorial text-3xl sm:text-4xl text-[#231917]">
              Three profiles, <span className="italic">one</span> shared craft.
            </h2>
          </div>
          <Link
            to="/signup"
            className="text-xs font-semibold uppercase tracking-[0.15em] text-[#581718] underline underline-offset-4"
          >
            Join to explore full feed →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_PROFILES.map((dev) => (
            <article key={dev.name} className="dt-surface p-6 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#65564f]">
                  {dev.issue}
                </p>
                <h3 className="mt-3 font-editorial text-2xl text-[#231917]">{dev.name}</h3>
                <p className="text-xs font-medium text-[#581718] mt-0.5">{dev.role}</p>
                <p className="mt-3 text-sm text-[#65564f] leading-relaxed">{dev.bio}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#d8ccb8] flex flex-wrap gap-1.5">
                {dev.stack.map((tech) => (
                  <span
                    key={tech}
                    className="text-[11px] px-2.5 py-0.5 bg-[#ece3d3] border border-[#d8ccb8] text-[#231917]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How It Works Strip */}
      <section id="how-it-works" className="border-t border-[#d8ccb8] bg-[#ece3d3]/60 px-6 py-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#65564f]">
              READY WHEN YOU ARE
            </p>
            <h2 className="mt-1 font-editorial text-2xl sm:text-3xl text-[#231917]">
              Set up your profile and start connecting today.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/signup"
              className="px-5 py-3 text-xs font-semibold uppercase tracking-wider dt-btn-primary"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="px-5 py-3 text-xs font-semibold uppercase tracking-wider dt-btn-outline"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
      <Footer/>
    </div>
  );
}