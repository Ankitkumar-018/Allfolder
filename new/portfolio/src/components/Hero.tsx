import { profile, heroBadges, stats } from "../data";
import { ShieldCheck, Github, Linkedin, Mail } from "./Icons";

export default function Hero() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-b border-zinc-200/80 bg-cream pb-20 pt-32 text-zinc-900 md:pb-28 md:pt-40"
    >
      <div className="pointer-events-none absolute right-1/4 top-0 -z-0 h-96 w-96 rounded-full bg-amber-200/20 blur-3xl" />
      <div className="pointer-events-none absolute left-10 top-1/3 -z-0 h-80 w-80 rounded-full bg-zinc-200/40 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 -z-0 bg-paper-grid bg-paper-grid opacity-35" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left column */}
          <div className="flex flex-col items-start space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-zinc-200/90 bg-white/90 px-4 py-2 text-xs text-zinc-700 shadow-premium-sm backdrop-blur-md transition-all duration-200 hover:shadow-premium-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
              </span>
              <span className="font-semibold text-emerald-800">
                {profile.availability}
              </span>
              <span className="text-zinc-300">|</span>
              <span className="hidden font-medium text-zinc-500 sm:inline">
                {profile.location}
              </span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.15] tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
              Hello, I'm <span className="text-zinc-900">{profile.name}</span>
            </h1>

            <p className="text-lg font-medium tracking-wide text-zinc-700 sm:text-xl">
              {profile.title}
            </p>

            <p className="max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              {profile.summary}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {heroBadges.map((b) => (
                <span
                  key={b.label}
                  className="flex items-center gap-1.5 rounded-lg border border-zinc-200/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-zinc-800 shadow-premium-xs backdrop-blur-xs transition-all duration-200 hover:border-zinc-300 hover:shadow-premium-sm"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-zinc-600" />
                  {b.label}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white shadow-premium-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 hover:shadow-premium-md"
              >
                <Mail className="h-4 w-4" />
                Get in touch
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white/70 px-5 py-2.5 text-sm font-semibold text-zinc-700 shadow-premium-xs transition-all duration-200 hover:border-zinc-400 hover:text-zinc-900"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white/70 px-5 py-2.5 text-sm font-semibold text-zinc-700 shadow-premium-xs transition-all duration-200 hover:border-zinc-400 hover:text-zinc-900"
              >
                <Linkedin className="h-4 w-4" />
                LinkedIn
              </a>
            </div>
          </div>

          {/* Right column: Executive overview card */}
          <div className="relative lg:col-span-5">
            <div className="absolute -inset-1 -z-10 rounded-3xl bg-gradient-to-r from-amber-200/30 to-zinc-300/30 opacity-70 blur-xl" />
            <div className="relative space-y-6 rounded-2xl border border-zinc-200/90 bg-white/95 p-6 shadow-premium-xl backdrop-blur-md sm:p-8">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <div>
                  <h3 className="font-display text-base font-bold text-zinc-900">
                    Mentorship Overview
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Key metrics &amp; professional record
                  </p>
                </div>
                <div className="rounded-full border border-zinc-200 bg-zinc-100/90 px-3 py-1 text-[10px] font-bold text-zinc-700 shadow-premium-xs">
                  Masai School
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="flex flex-col items-start rounded-xl border border-zinc-200/80 bg-gradient-to-b from-cream to-white p-4 shadow-premium-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-premium-sm"
                  >
                    <span className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
                      {s.value}
                    </span>
                    <span className="mt-1 text-xs font-medium text-zinc-600">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>

              <a
                href="#contact"
                className="group flex items-center justify-between rounded-xl bg-zinc-900 p-4 text-white shadow-card-dark transition-all duration-300 hover:-translate-y-0.5 hover:bg-zinc-800 hover:shadow-premium-xl"
              >
                <span className="text-sm font-semibold">
                  Let's work together
                </span>
                <span className="text-lg transition-transform group-hover:translate-x-1">
                  →
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
