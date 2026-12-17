import { projects } from "../data";
import { Layers } from "./Icons";
import SectionHeader from "./SectionHeader";

export default function Projects() {
  return (
    <section
      id="projects"
      className="relative overflow-hidden border-b border-zinc-200 bg-cream py-24 text-zinc-900"
    >
      <div className="pointer-events-none absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-zinc-200/50 blur-3xl" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          icon={<Layers className="h-3.5 w-3.5 text-zinc-600" />}
          eyebrow="Engineering Showcase"
          title="Selected Projects"
          description="From the LMS platform serving 20,000+ learners to interview-prep tooling and a self-built blogging platform."
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <div
              key={p.name}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-premium-sm transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-premium-xl"
            >
              <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
                <div className="space-y-3">
                  <span className="inline-block rounded-full border border-zinc-200 bg-zinc-100/90 px-3 py-1 text-[11px] font-bold text-zinc-700 shadow-premium-xs">
                    {p.category}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold text-zinc-900 transition-colors group-hover:text-zinc-700">
                      {p.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-zinc-500">
                      {p.tagline}
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-600">
                    {p.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {p.tech.map((t) => (
                      <span
                        key={t}
                        className="rounded border border-zinc-200 bg-cream px-2.5 py-0.5 text-[10px] font-medium text-zinc-700 shadow-premium-xs"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
