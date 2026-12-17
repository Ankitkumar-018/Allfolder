import { useState } from "react";
import type { Slide, SlideStat } from "../../services/presentationApi";
import { logoCandidates } from "./logo";

interface SlideRendererProps {
  slide: Slide;
  totalSlides?: number;
}

export function targetKey(text: string) {
  return text.trim().toLowerCase();
}

const TONE_TEXT: Record<SlideStat["tone"], string> = {
  positive: "text-emerald-700",
  negative: "text-red-700",
  neutral: "text-[#1b2942]",
};

function BrandLogo({ query }: { query: string }) {
  const candidates = logoCandidates(query);
  const [attempt, setAttempt] = useState(0);

  if (attempt >= candidates.length) return null;

  return (
    <img
      src={candidates[attempt]}
      alt=""
      className="h-9 w-9 flex-shrink-0 rounded-md border border-black/10 bg-white object-contain p-1"
      onError={() => setAttempt((a) => a + 1)}
    />
  );
}

function Kicker({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className="font-mono text-[13px] font-medium uppercase tracking-[0.15em] text-[#8a6d3b]">
      {text}
    </p>
  );
}

function Footer({ slide, totalSlides }: { slide: Slide; totalSlides?: number }) {
  return (
    <div className="mt-auto flex items-center justify-between border-t border-black/10 px-14 pb-8 pt-4">
      <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
        {slide.kicker || "Presentation"}
      </p>
      <p className="font-mono text-[11px] text-neutral-400">
        {String(slide.slideNumber).padStart(2, "0")}
        {totalSlides ? ` / ${String(totalSlides).padStart(2, "0")}` : ""}
      </p>
    </div>
  );
}

function Chrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#f6f1e6] text-[#1b1a17]">
      <div className="h-[6px] w-full bg-gradient-to-r from-[#c8952c] via-[#e0b45c] to-[#c8952c]" />
      <div className="flex flex-1 flex-col px-14 pt-10">{children}</div>
    </div>
  );
}

function StatBlock({ stat }: { stat: SlideStat }) {
  return (
    <div data-target={targetKey(stat.label)} className="flex flex-col">
      <p className={`font-mono text-4xl font-bold tabular-nums ${TONE_TEXT[stat.tone]}`}>{stat.value}</p>
      <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-neutral-500">{stat.label}</p>
    </div>
  );
}

function StatsSidebar({ stats }: { stats: SlideStat[] }) {
  const [hero, ...rest] = stats;
  return (
    <div className="flex w-[340px] flex-shrink-0 flex-col rounded-lg bg-[#101d33] p-7 text-white">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">Key Figures</p>

      {hero && (
        <div data-target={targetKey(hero.label)} className="mt-4 border-b border-white/10 pb-5">
          <p
            className={`font-mono text-5xl font-bold tabular-nums ${
              hero.tone === "positive"
                ? "text-emerald-400"
                : hero.tone === "negative"
                  ? "text-red-400"
                  : "text-white"
            }`}
          >
            {hero.value}
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-white/50">{hero.label}</p>
        </div>
      )}

      {rest.length > 0 && (
        <div className="mt-4 space-y-3">
          {rest.map((s) => (
            <div key={s.label} data-target={targetKey(s.label)} className="flex items-baseline justify-between">
              <span className="font-mono text-[12px] text-white/50">{s.label}</span>
              <span
                className={`font-mono text-sm font-semibold tabular-nums ${
                  s.tone === "positive"
                    ? "text-emerald-400"
                    : s.tone === "negative"
                      ? "text-red-400"
                      : "text-white"
                }`}
              >
                {s.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SlideRenderer({ slide, totalSlides }: SlideRendererProps) {
  if (slide.visualType === "title") {
    return (
      <Chrome>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <Kicker text={slide.kicker} />
          <div className="mt-4 flex items-center gap-4">
            {slide.logoQuery && <BrandLogo query={slide.logoQuery} />}
            <h1
              data-target={targetKey(slide.title)}
              className="font-serif text-6xl font-bold leading-[1.05] text-[#1b1a17]"
            >
              {slide.title}
            </h1>
          </div>
          {slide.subtitle && (
            <p data-target={targetKey(slide.subtitle)} className="mt-5 font-serif text-2xl italic text-neutral-500">
              {slide.subtitle}
            </p>
          )}
          <span className="mt-7 h-[3px] w-16 bg-[#c8952c]" />
        </div>
        <Footer slide={slide} totalSlides={totalSlides} />
      </Chrome>
    );
  }

  if (slide.visualType === "closing") {
    return (
      <Chrome>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <Kicker text={slide.kicker} />
          <h1 data-target={targetKey(slide.title)} className="mt-4 font-serif text-5xl font-bold text-[#1b1a17]">
            {slide.title}
          </h1>
          {slide.subtitle && (
            <p
              data-target={targetKey(slide.subtitle)}
              className="mt-5 rounded-full border border-[#c8952c]/40 bg-[#c8952c]/10 px-7 py-2.5 font-serif text-xl text-[#8a6d3b]"
            >
              {slide.subtitle}
            </p>
          )}
        </div>
        <Footer slide={slide} totalSlides={totalSlides} />
      </Chrome>
    );
  }

  if (slide.layout === "stats" && slide.stats.length > 0) {
    return (
      <Chrome>
        <div className="flex flex-1 gap-12">
          <div className="flex flex-1 flex-col justify-center">
            <Kicker text={slide.kicker} />
            <div className="mt-3 flex items-center gap-3">
              {slide.logoQuery && <BrandLogo query={slide.logoQuery} />}
              <h2 data-target={targetKey(slide.title)} className="font-serif text-4xl font-bold text-[#1b1a17]">
                {slide.title}
              </h2>
            </div>
            {slide.subtitle && (
              <p data-target={targetKey(slide.subtitle)} className="mt-3 font-serif text-xl italic text-neutral-500">
                {slide.subtitle}
              </p>
            )}
            {slide.bullets.length > 0 && (
              <ul className="mt-8 space-y-3">
                {slide.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    data-target={targetKey(bullet)}
                    className="border-l-2 border-[#c8952c]/50 pl-4 font-serif text-lg text-[#2a2924]"
                  >
                    {bullet}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-shrink-0 flex-wrap content-center gap-8 py-6 lg:hidden">
            {slide.stats.map((s) => (
              <StatBlock key={s.label} stat={s} />
            ))}
          </div>
          <div className="hidden flex-shrink-0 items-center lg:flex">
            <StatsSidebar stats={slide.stats} />
          </div>
        </div>
        <Footer slide={slide} totalSlides={totalSlides} />
      </Chrome>
    );
  }

  if (slide.layout === "comparison" && slide.bullets.length > 1) {
    const mid = Math.ceil(slide.bullets.length / 2);
    const columns = [slide.bullets.slice(0, mid), slide.bullets.slice(mid)];

    return (
      <Chrome>
        <Kicker text={slide.kicker} />
        <h2 data-target={targetKey(slide.title)} className="mt-3 font-serif text-4xl font-bold text-[#1b1a17]">
          {slide.title}
        </h2>
        {slide.subtitle && (
          <p data-target={targetKey(slide.subtitle)} className="mt-2 font-serif text-lg italic text-neutral-500">
            {slide.subtitle}
          </p>
        )}
        <div className="mt-8 grid flex-1 grid-cols-2 divide-x divide-black/10">
          {columns.map((col, colIndex) => (
            <div key={colIndex} className={`flex flex-col gap-4 ${colIndex === 0 ? "pr-8" : "pl-8"}`}>
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#8a6d3b]">
                {colIndex === 0 ? "A" : "B"}
              </p>
              {col.map((bullet) => (
                <p key={bullet} data-target={targetKey(bullet)} className="font-serif text-lg text-[#2a2924]">
                  {bullet}
                </p>
              ))}
            </div>
          ))}
        </div>
        <Footer slide={slide} totalSlides={totalSlides} />
      </Chrome>
    );
  }

  return (
    <Chrome>
      <Kicker text={slide.kicker} />
      <div className="mt-3 flex items-center gap-3">
        {slide.logoQuery && <BrandLogo query={slide.logoQuery} />}
        <h2 data-target={targetKey(slide.title)} className="font-serif text-4xl font-bold text-[#1b1a17]">
          {slide.title}
        </h2>
      </div>
      {slide.subtitle && (
        <p data-target={targetKey(slide.subtitle)} className="mt-2 font-serif text-lg italic text-neutral-500">
          {slide.subtitle}
        </p>
      )}

      <ul className="mt-8 flex flex-1 flex-col justify-center gap-5">
        {slide.bullets.map((bullet, i) => (
          <li key={bullet} data-target={targetKey(bullet)} className="flex items-start gap-4 border-t border-black/10 pt-4 first:border-t-0 first:pt-0">
            <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-[#c8952c]/60 font-mono text-xs font-bold text-[#8a6d3b]">
              {i + 1}
            </span>
            <span className="font-serif text-2xl leading-snug text-[#1b1a17]">{bullet}</span>
          </li>
        ))}
      </ul>

      <Footer slide={slide} totalSlides={totalSlides} />
    </Chrome>
  );
}
