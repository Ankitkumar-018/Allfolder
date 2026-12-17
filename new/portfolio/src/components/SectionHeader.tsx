import type { ReactNode } from "react";

export default function SectionHeader({
  icon,
  eyebrow,
  title,
  description,
}: {
  icon: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto mb-16 flex max-w-3xl flex-col items-center space-y-4 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 shadow-premium-xs">
        {icon}
        <span>{eyebrow}</span>
      </div>
      <h2 className="font-display text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      <p className="max-w-2xl text-base text-zinc-600 sm:text-lg">
        {description}
      </p>
    </div>
  );
}
