import { experience } from "../data";
import { Briefcase, Building2 } from "./Icons";
import SectionHeader from "./SectionHeader";

export default function Experience() {
  return (
    <section
      id="experience"
      className="relative overflow-hidden border-b border-zinc-200 bg-white py-24 text-zinc-900"
    >
      <div className="pointer-events-none absolute -left-40 top-1/2 h-96 w-96 rounded-full bg-zinc-100/80 blur-3xl" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          icon={<Briefcase className="h-3.5 w-3.5 text-zinc-600" />}
          eyebrow="Professional Career Record"
          title="Work Experience & Leadership"
          description="Four years mentoring learners and shipping production features alongside them — from live cohort delivery to LMS platforms serving thousands of users."
        />

        <div className="relative mx-auto max-w-4xl space-y-10 border-l-2 border-zinc-200 pl-6 sm:pl-8">
          {experience.map((job) => (
            <div key={job.org} className="group relative">
              <div
                className={`absolute -left-[31px] top-3.5 h-5 w-5 rounded-full border-4 shadow-premium-xs transition-all duration-300 sm:-left-[39px] ${
                  job.current
                    ? "scale-110 border-white bg-zinc-900 ring-4 ring-zinc-200/80"
                    : "border-white bg-zinc-400 ring-4 ring-zinc-100"
                }`}
              />
              <div
                className={`rounded-2xl border p-6 transition-all duration-300 sm:p-8 ${
                  job.current
                    ? "border-zinc-300/90 bg-gradient-to-b from-cream to-white shadow-premium-lg ring-1 ring-zinc-950/5"
                    : "border-zinc-200 bg-white shadow-premium-sm"
                }`}
              >
                <div className="flex flex-col justify-between gap-2 border-b border-zinc-100 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl font-bold text-zinc-900 transition-colors group-hover:text-zinc-700">
                        {job.role}
                      </h3>
                      {job.current && (
                        <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 shadow-premium-xs">
                          Current Role
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-zinc-700">
                      <Building2 className="h-4 w-4 text-zinc-500" />
                      <span>{job.org}</span>
                      <span className="text-zinc-300">·</span>
                      <span className="font-normal text-zinc-500">
                        {job.location}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col text-xs text-zinc-500 sm:items-end">
                    <span className="font-mono font-semibold text-amber-600">
                      {job.period}
                    </span>
                    <span className="italic">{job.subroles}</span>
                  </div>
                </div>

                <p className="mt-3 text-xs italic text-zinc-400">
                  {job.note}
                </p>

                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-zinc-600">
                  {job.highlights.map((h) => (
                    <li key={h} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 flex-none rounded-full bg-amber-500" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
