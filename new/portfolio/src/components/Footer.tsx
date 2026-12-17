import { profile } from "../data";

export default function Footer() {
  return (
    <footer className="bg-cream py-8 text-center font-mono text-sm text-zinc-400">
      © {new Date().getFullYear()} {profile.name}. Built with React &amp;
      Tailwind.
    </footer>
  );
}
