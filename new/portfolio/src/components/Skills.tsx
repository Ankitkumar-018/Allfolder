import { skillGroups, education, certifications } from "../data";
import { CodeXml, Briefcase, Award, GraduationCap } from "./Icons";
import SectionHeader from "./SectionHeader";

const iconMap = {
  code: CodeXml,
  briefcase: Briefcase,
  cpu: CodeXml,
};

export default function Skills() {
  return (
    <section
      id="skills"
      className="relative overflow-hidden border-b border-zinc-200 bg-cream py-24 text-zinc-900"
    >
      <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-zinc-200/50 blur-3xl" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          icon={<CodeXml className="h-3.5 w-3.5 text-zinc-600" />}
          eyebrow="Technical Capabilities"
          title="Skills & Education"
          description="Core technical skill levels alongside mentorship strengths, academic background and certifications."
        />

        <div className="mb-16 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {skillGroups.map((group) => {
            const Icon = iconMap[group.icon];
            return (
              <div
                key={group.category}
                className="space-y-6 rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-premium-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-premium-lg sm:p-8"
              >
                <div className="flex items-center gap-3.5 border-b border-zinc-100 pb-4">
                  <div className="rounded-xl bg-zinc-900 p-2.5 text-white shadow-premium-xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-zinc-900">
                    {group.category}
                  </h3>
                </div>
                <div className="space-y-4">
                  {group.items.map((item) => (
                    <div key={item.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-zinc-800">
                            {item.name}
                          </span>
                          <span className="rounded border border-zinc-200 bg-cream px-2 py-0.5 text-[10px] font-bold text-zinc-700 shadow-premium-xs">
                            {item.level}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-zinc-500">
                          {item.pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full border border-zinc-200/60 bg-zinc-100">
                        <div
                          className="h-full rounded-full bg-zinc-900 shadow-sm transition-all duration-700"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-premium-sm sm:p-8">
            <div className="flex items-center gap-3.5 border-b border-zinc-100 pb-4">
              <div className="rounded-xl bg-zinc-900 p-2.5 text-white shadow-premium-xs">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-zinc-900">
                Education
              </h3>
            </div>
            <ul className="space-y-3">
              {education.map((e) => (
                <li key={e.degree}>
                  <div className="font-semibold text-zinc-900">
                    {e.degree}
                  </div>
                  <div className="text-sm text-zinc-500">
                    {e.school}
                    {e.period ? ` · ${e.period}` : ""}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-premium-sm sm:p-8">
            <div className="flex items-center gap-3.5 border-b border-zinc-100 pb-4">
              <div className="rounded-xl bg-zinc-900 p-2.5 text-white shadow-premium-xs">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-zinc-900">
                Certifications &amp; Achievements
              </h3>
            </div>
            <ul className="space-y-2 text-sm text-zinc-600">
              {certifications.map((c) => (
                <li key={c} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 flex-none rounded-full bg-amber-500" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
