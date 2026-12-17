import { profile } from "../data";
import { Mail, Phone, MapPin, Github, Linkedin } from "./Icons";
import SectionHeader from "./SectionHeader";

export default function Contact() {
  return (
    <section
      id="contact"
      className="relative overflow-hidden border-b border-zinc-200 bg-white py-24 text-zinc-900"
    >
      <div className="pointer-events-none absolute right-1/4 top-1/2 h-96 w-96 rounded-full bg-zinc-100/80 blur-3xl" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          icon={<Mail className="h-3.5 w-3.5 text-zinc-600" />}
          eyebrow="Direct Inquiries"
          title="Let's Work Together"
          description="Open to mentoring, full-stack engineering and curriculum work. Reach out by email, phone, or connect on GitHub / LinkedIn."
        />

        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-2">
          <ContactCard
            icon={<Mail className="h-4 w-4" />}
            label="Email Address"
            value={profile.email}
            href={`mailto:${profile.email}`}
          />
          <ContactCard
            icon={<Phone className="h-4 w-4" />}
            label="Phone"
            value={profile.phone}
            href={`tel:${profile.phone.replace(/\s/g, "")}`}
          />
          <ContactCard
            icon={<MapPin className="h-4 w-4" />}
            label="Location"
            value={profile.location}
          />
          <ContactCard
            icon={<Github className="h-4 w-4" />}
            label="GitHub (Primary)"
            value="Ankitkumar-018"
            href={profile.github}
            external
          />
          <ContactCard
            icon={<Github className="h-4 w-4" />}
            label="GitHub (Archive)"
            value="Ankitkumar-tech"
            href={profile.githubSecondary}
            external
          />
        </div>

        <div className="mx-auto mt-6 flex max-w-4xl justify-center">
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 shadow-premium-xs transition-all duration-200 hover:border-zinc-400 hover:text-zinc-900"
          >
            <Linkedin className="h-4 w-4" />
            Connect on LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
}

function ContactCard({
  icon,
  label,
  value,
  href,
  external,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
}) {
  const content = (
    <div className="flex items-center gap-3.5 rounded-xl border border-zinc-200/90 bg-white p-4 shadow-premium-xs transition-all hover:border-zinc-300">
      <div className="rounded-lg bg-zinc-900 p-2.5 text-white shadow-premium-xs">
        {icon}
      </div>
      <div>
        <span className="block text-[10px] font-bold uppercase text-zinc-400">
          {label}
        </span>
        <span className="block text-sm font-bold text-zinc-900">{value}</span>
      </div>
    </div>
  );

  if (!href) return content;

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="block hover:no-underline"
    >
      {content}
    </a>
  );
}
