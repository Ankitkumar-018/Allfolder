/** Fallback used when no email API key is configured, so local dev never crashes on a send. */
export async function send({ to, subject, html }) {
  console.log(`\n[email:console] Would send to ${to} — "${subject}"\n${html}\n`);
  return { simulated: true };
}
