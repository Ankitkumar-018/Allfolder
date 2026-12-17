/**
 * Splits a topic's estimatedMinutes into a study-loop breakdown, following the roadmap's
 * "Concept -> Required Math -> Implement from Scratch -> Use Library -> Build Project ->
 * Explain in Own Words" methodology (spec section 14/5). Segment weights are tuned so a
 * ~170-minute concept-with-math day matches the sample plan in the spec (30/20/45/30/30/15).
 */
export function buildStudyBreakdown(topic) {
  const total = topic.estimatedMinutes;

  if (topic.type === 'PROJECT') {
    const segments = [
      { label: 'Recap & plan', minutes: round5(total * 0.1) },
      { label: 'Implementation', minutes: round5(total * 0.55) },
      { label: 'Testing & debugging', minutes: round5(total * 0.2) },
      { label: 'Explain in own words', minutes: round5(total * 0.15) },
    ];
    return finalize(segments, total);
  }

  if (topic.type === 'REVISION') {
    const segments = [
      { label: 'Review weak topics', minutes: round5(total * 0.4) },
      { label: 'Re-implement / re-derive', minutes: round5(total * 0.35) },
      { label: 'Explain in own words', minutes: round5(total * 0.25) },
    ];
    return finalize(segments, total);
  }

  if (topic.hasMath) {
    const segments = [
      { label: 'Concept', minutes: round5(total * 0.176) },
      { label: 'Required math', minutes: round5(total * 0.118) },
      { label: 'Implement from scratch (NumPy)', minutes: round5(total * 0.265) },
      { label: 'Use library (scikit-learn/PyTorch)', minutes: round5(total * 0.176) },
      { label: 'Practice', minutes: round5(total * 0.176) },
      { label: 'Explain in own words', minutes: round5(total * 0.088) },
    ];
    return finalize(segments, total);
  }

  const segments = [
    { label: 'Concept', minutes: round5(total * 0.22) },
    { label: 'Implement from scratch', minutes: round5(total * 0.28) },
    { label: 'Use library', minutes: round5(total * 0.22) },
    { label: 'Practice', minutes: round5(total * 0.18) },
    { label: 'Explain in own words', minutes: round5(total * 0.1) },
  ];
  return finalize(segments, total);
}

function round5(n) {
  return Math.max(5, Math.round(n / 5) * 5);
}

function finalize(segments, total) {
  const summedMinutes = segments.reduce((sum, s) => sum + s.minutes, 0);
  return { segments, totalMinutes: summedMinutes, plannedMinutes: total };
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} minutes`;
  if (mins === 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
  return `${hours} hour${hours > 1 ? 's' : ''} ${mins} minutes`;
}
