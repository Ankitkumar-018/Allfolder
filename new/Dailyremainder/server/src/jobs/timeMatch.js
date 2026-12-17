/** True when `current` (HH:mm) falls in the `windowMinutes` bucket starting at `target` (HH:mm). */
export function isTimeMatch(current, target, windowMinutes = 5) {
  if (!current || !target) return false;
  const [ch, cm] = current.split(':').map(Number);
  const [th, tm] = target.split(':').map(Number);
  const currentMinutes = ch * 60 + cm;
  const targetMinutes = th * 60 + tm;
  const diff = currentMinutes - targetMinutes;
  return diff >= 0 && diff < windowMinutes;
}
