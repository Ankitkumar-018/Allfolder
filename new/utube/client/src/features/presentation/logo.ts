// Best-effort brand logo lookup via Clearbit's free, keyless logo API. This is a
// plain image fetch (not an AI call) — if a guessed domain doesn't exist or isn't
// reachable, SlideRenderer tries the next candidate, then hides the badge
// entirely, so a wrong guess never breaks the slide.
export function logoCandidates(query: string): string[] {
  const cleaned = query.trim();
  if (!cleaned) return [];

  const joined = cleaned.toLowerCase().replace(/[^a-z0-9]/g, "");
  const firstWord = cleaned.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().split(/\s+/)[0];

  const domains = Array.from(new Set([joined, firstWord].filter(Boolean)));
  return domains.map((domain) => `https://logo.clearbit.com/${domain}.com?size=128`);
}
