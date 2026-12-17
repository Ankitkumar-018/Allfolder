import type { Quiz, QuizAnswers, QuizScore } from './types';

export function scoreQuiz(quiz: Quiz, answers: QuizAnswers): QuizScore {
  const perQuestion: Record<string, boolean> = {};
  let correct = 0;
  let unanswered = 0;
  for (const q of quiz.questions) {
    const given = answers[q.id];
    if (given === undefined) unanswered += 1;
    const ok = given === q.answer;
    perQuestion[q.id] = ok;
    if (ok) correct += 1;
  }
  const total = quiz.questions.length;
  return { correct, total, percent: total === 0 ? 0 : Math.round((correct / total) * 100), perQuestion, unanswered };
}
