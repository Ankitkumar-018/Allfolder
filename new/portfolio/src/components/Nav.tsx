import { useEffect, useState } from "react";
import { navLinks, profile } from "../data";
import { MessageSquare } from "./Icons";

export default function Nav() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("about");

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed left-0 right-0 top-0 z-50 bg-cream/80 py-4 backdrop-blur-md">
      <div
        className="absolute left-0 top-0 h-[2px] bg-zinc-900 transition-all duration-150"
        style={{ width: `${progress}%` }}
      />
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#about" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 font-display text-lg font-bold tracking-tight text-white shadow-premium-sm transition-all duration-200 group-hover:-translate-y-0.5 group-hover:bg-zinc-800 group-hover:shadow-premium-md">
            {profile.initials}
          </div>
          <div className="flex flex-col">
            <span className="font-display text-base font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-zinc-700">
              {profile.name}
            </span>
            <span className="text-[11px] font-medium tracking-wide text-zinc-500">
              {profile.title}
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-1 rounded-full border border-zinc-200/80 bg-white/95 p-1 shadow-premium-xs backdrop-blur-md xl:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 ${
                active === link.href.slice(1)
                  ? "bg-zinc-900 text-white shadow-premium-xs"
                  : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={`https://wa.me/${profile.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-premium-xs transition-all duration-200 hover:bg-emerald-700 hover:shadow-premium-sm md:inline-flex"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Chat</span>
          </a>
          <a
            href="/Ankit_Kumar_resume.pdf"
            download
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-2 text-xs font-bold text-white shadow-premium-xs transition-all duration-200 hover:bg-zinc-800 hover:shadow-premium-sm"
          >
            <span>Resume</span>
          </a>
        </div>
      </div>
    </header>
  );
}
