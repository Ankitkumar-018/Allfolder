function wrap(title, bodyHtml) {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;">
      <h1 style="font-size:16px;color:#111827;">${title}</h1>
      ${bodyHtml}
    </div>
  `;
}

export function buildExerciseReminderEmail(habit) {
  return {
    subject: `Exercise time — ${habit.name}`,
    html: wrap('Exercise reminder', `<p style="color:#374151;">Today's target: ${habit.duration} minutes of ${habit.name}.</p>`),
  };
}

export function buildChantingReminderEmail(habit) {
  return {
    subject: `${habit.name} time`,
    html: wrap(`${habit.name} reminder`, `<p style="color:#374151;">Take ${habit.duration} minutes for ${habit.name}.</p>`),
  };
}

export function buildExpenseReminderEmail() {
  return {
    subject: 'Daily Expense Check',
    html: wrap('Log today\'s expenses', `
      <p style="color:#374151;">A quick note to log what you spent today — Food, Transport, and anything else.</p>
      <p style="color:#6b7280;">Open the Expenses tab or use Quick Update, e.g. "Food 250, Uber 180".</p>
    `),
  };
}

export function buildDailyReviewEmail(review) {
  return {
    subject: `Daily Review — ${review.overallScore}% today`,
    html: wrap('Your daily review is ready', `
      <p style="color:#374151;">Overall completion: <strong>${review.overallScore}%</strong></p>
      <p style="color:#6b7280;">Learning ${review.scoreBreakdown.learning}% · Office ${review.scoreBreakdown.office}% · Exercise ${review.scoreBreakdown.exercise}% · Habits ${review.scoreBreakdown.habits}% · Finance ${review.scoreBreakdown.finance}% · Expense discipline ${review.scoreBreakdown.expenseDiscipline}%</p>
      <p style="color:#374151;">What went wrong today, if anything? Add a note in the app.</p>
    `),
  };
}

export function buildWeeklyReviewEmail(review) {
  return {
    subject: `Weekly Review — ${review.overallScore}% this week`,
    html: wrap('Your weekly review is ready', `
      <p style="color:#374151;">Overall: <strong>${review.overallScore}%</strong></p>
      <p style="color:#6b7280;">Best area: ${review.bestArea} · Weakest area: ${review.weakestArea}</p>
      <p style="color:#374151;">${review.recommendations.join('<br/>')}</p>
    `),
  };
}

export function buildMonthlyReviewEmail(review) {
  return {
    subject: `Monthly Review — ${review.month}/${review.year}`,
    html: wrap('Your monthly review is ready', `
      <p style="color:#374151;">${review.majorAchievements.join('<br/>') || 'No standout achievements logged.'}</p>
      <p style="color:#6b7280;">Priorities for next month:</p>
      <p style="color:#374151;">${review.nextMonthPriorities.join('<br/>')}</p>
    `),
  };
}
