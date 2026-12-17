// Sends the password-reset code by email through a Gmail account (free).
// Needs GMAIL_USER and GMAIL_APP_PASSWORD (a 16-letter Google "app password", not the normal password). Without them, email is off
// and the instructor hands out codes from the admin page instead.
import nodemailer, { type Transporter } from "nodemailer";

const user = () => (process.env.GMAIL_USER || "").trim();
const pass = () => (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
export const mailEnabled = () => !!user() && !!pass();

let transport: Transporter | null = null;
const tx = () => (transport ??= nodemailer.createTransport({ service: "gmail", auth: { user: user(), pass: pass() } }));

export async function sendResetCode(to: string, name: string, code: string, minutes: number): Promise<void> {
  const shown = code.replace(/^(.{4})(.+)$/, "$1-$2");
  const from = process.env.MAIL_FROM?.trim() || `Ladder <${user()}>`;
  await tx().sendMail({
    from, to,
    subject: "Your Ladder password reset code",
    text: `Hi ${name},\n\nYour password reset code is: ${shown}\n\nIt works once and expires in ${minutes} minutes. Enter it on the "Forgot password?" page together with your new password.\n\nIf you didn't ask for this, ignore this email; your password has not changed.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:420px"><p>Hi ${esc(name)},</p><p>Your password reset code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:3px;font-family:ui-monospace,monospace">${shown}</p><p>It works once and expires in ${minutes} minutes. Enter it on the “Forgot password?” page together with your new password.</p><p style="color:#666">If you didn't ask for this, ignore this email; your password has not changed.</p></div>`,
  });
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
