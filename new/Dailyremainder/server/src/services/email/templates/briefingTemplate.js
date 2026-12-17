import { dayjs } from '../../../utils/dateUtils.js';

function section(title, bodyHtml) {
  return `<tr><td style="padding:16px 0;border-top:1px solid #e5e7eb;">
    <h2 style="font-size:15px;margin:0 0 8px;color:#111827;">${title}</h2>
    ${bodyHtml}
  </td></tr>`;
}

function list(items) {
  if (!items.length) return '<p style="color:#6b7280;margin:0;">Nothing scheduled.</p>';
  return `<ul style="margin:0;padding-left:18px;color:#374151;">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
}

/** One consolidated morning email (rule: never send 10 separate emails in the morning). */
export function buildMorningBriefingEmail(user, dashboard) {
  const dateLabel = dayjs().tz(user.timezone).format('dddd, MMMM D, YYYY');

  const topThreeHtml = list(dashboard.topThree.map((t) => `<strong>${t.label}</strong> — ${t.meta}`));

  const learningHtml = dashboard.learning
    ? `<p style="margin:0 0 6px;color:#374151;">Day ${dashboard.learning.currentDay} / ${dashboard.learning.totalDays}</p>
       <p style="margin:0;color:#374151;"><strong>${dashboard.learning.topic.title}</strong></p>
       <p style="margin:4px 0 0;color:#6b7280;">${dashboard.learning.topic.subtopics.join(', ')}</p>`
    : '<p style="color:#6b7280;margin:0;">No active learning plan.</p>';

  const officeHtml = list(dashboard.office.openTasks.map(
    (t) => `${t.title} — due ${dayjs(t.deadline).tz(user.timezone).format('h:mm A')} (${t.priority})`
  ));

  const habitsHtml = list(dashboard.habits.map(
    (h) => `${h.habit.name} at ${h.habit.preferredTime}${h.log ? ` — ${h.log.status}` : ''}`
  ));

  const financeHtml = `<p style="margin:0;color:#374151;">Spend 10–15 minutes on your market/portfolio review today. No automated trades are made — this is a review-only reminder.</p>`;

  const focusHtml = `<p style="margin:0;color:#374151;font-style:italic;">${dashboard.dailyFocus}</p>`;

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;">
      <h1 style="font-size:18px;color:#111827;">Good Morning, ${user.name.split(' ')[0]}!</h1>
      <p style="color:#6b7280;margin:0 0 8px;">${dateLabel}</p>
      <table style="width:100%;border-collapse:collapse;">
        ${section("Today's Top 3", topThreeHtml)}
        ${section('Learning', learningHtml)}
        ${section('Office', officeHtml)}
        ${section('Habits', habitsHtml)}
        ${section('Finance', financeHtml)}
        ${section("Today's Focus", focusHtml)}
      </table>
    </div>
  `;

  return { subject: `Your day ahead — ${dateLabel}`, html };
}
