// Default weights from spec section 28. Kept centralized so they stay easy to make configurable later.
export const SCORE_WEIGHTS = {
  learning: 0.25,
  office: 0.25,
  exercise: 0.15,
  habits: 0.10, // spiritual/chanting
  finance: 0.10,
  expenseDiscipline: 0.15,
};

const HABIT_STATUS_SCORE = { COMPLETED: 100, PARTIALLY_COMPLETED: 50, MISSED: 0, NOT_SCHEDULED: 100 };

export function scoreLearning({ plannedMinutes, actualMinutes, topicsCompleted }) {
  if (plannedMinutes > 0) return Math.min(100, Math.round((actualMinutes / plannedMinutes) * 100));
  return topicsCompleted > 0 ? 100 : 0;
}

export function scoreOffice({ completed, total }) {
  if (total === 0) return 100; // nothing due — not punitive
  return Math.round((completed / total) * 100);
}

export function scoreHabitStatus(status) {
  return HABIT_STATUS_SCORE[status] ?? 100;
}

export function scoreFinance(marketReviewCompleted) {
  return marketReviewCompleted ? 100 : 0;
}

export function scoreExpenseDiscipline(todayTotal, trailingAverage) {
  if (!trailingAverage || trailingAverage <= 0) return 100; // no history yet — neutral, not punitive
  const ratio = todayTotal / trailingAverage;
  if (ratio <= 1.1) return 100;
  if (ratio <= 1.5) return 60;
  return 30;
}

export function computeOverallScore(breakdown) {
  const weighted =
    breakdown.learning * SCORE_WEIGHTS.learning +
    breakdown.office * SCORE_WEIGHTS.office +
    breakdown.exercise * SCORE_WEIGHTS.exercise +
    breakdown.habits * SCORE_WEIGHTS.habits +
    breakdown.finance * SCORE_WEIGHTS.finance +
    breakdown.expenseDiscipline * SCORE_WEIGHTS.expenseDiscipline;
  return Math.round(weighted);
}
